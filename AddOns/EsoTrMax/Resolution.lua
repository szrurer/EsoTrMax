local app = EsoTrMax
local switching = false
local graphics = SETTING_TYPE_GRAPHICS
local resolution = GRAPHICS_SETTING_RESOLUTION
local fullscreen = GRAPHICS_SETTING_FULLSCREEN
local exclusive = FULLSCREEN_MODE_FULLSCREEN_EXCLUSIVE

local function supports(width, height)
    local display = tonumber(GetSetting(graphics, GRAPHICS_SETTING_ACTIVE_DISPLAY))
    if not display then return false end
    local modes = { GetDisplayModes(display + 1) }
    for i = 1, #modes, 2 do
        if modes[i] == width and modes[i + 1] == height then return true end
    end
    return false
end

function app.ResolutionBusy() return switching end

local function snapshotDisplay()
    local mode = tonumber(GetSetting(graphics, fullscreen))
    local size = GetSetting(graphics, resolution)
    if not mode or not size or not size:match("^%d+x%d+$") then return nil, "Önceki ekran ayarı okunamadı." end
    return { mode = mode, size = size, display = GetSetting(graphics, GRAPHICS_SETTING_ACTIVE_DISPLAY) }
end

function app.BenchmarkDisplaySnapshot()
    if not supports(2560, 1440) or not supports(3840, 2160) then
        return nil, "Etkin ekranda hem 2560×1440 hem 3840×2160 modu bulunmalı."
    end
    return snapshotDisplay()
end

function app.BenchmarkDisplayMatches(snapshot, size)
    return GetSetting(graphics, GRAPHICS_SETTING_ACTIVE_DISPLAY) == snapshot.display
        and tonumber(GetSetting(graphics, fullscreen)) == exclusive and not IsGameInWindowedMode()
        and GetSetting(graphics, resolution) == size
end

local function setAndWait(id, value, ready, done)
    if ready() then done(true); return end
    SetSetting(graphics, id, tostring(value))
    ApplySettings()
    local function verify(attempt)
        if ready() then done(true)
        elseif attempt == 16 then done(false)
        else zo_callLater(function() verify(attempt + 1) end, 250) end
    end
    verify(0)
end

-- With no target size this restores the fullscreen resolution first, then the previous window mode.
function app.ApplyBenchmarkDisplay(snapshot, size, done)
    if GetSetting(graphics, GRAPHICS_SETTING_ACTIVE_DISPLAY) ~= snapshot.display then done(false); return end
    local function setMode(mode, callback)
        setAndWait(fullscreen, mode, function()
            return tonumber(GetSetting(graphics, fullscreen)) == mode and (mode ~= exclusive or not IsGameInWindowedMode())
        end, callback)
    end
    if not size and GetSetting(graphics, resolution) == snapshot.size then setMode(snapshot.mode, done); return end
    local target = size or snapshot.size
    setMode(exclusive, function(ok)
        if not ok then done(false); return end
        setAndWait(resolution, target, function() return app.BenchmarkDisplayMatches(snapshot, target) end, function(applied)
            if size then done(applied)
            else setMode(snapshot.mode, function(restored) done(applied and restored) end) end
        end)
    end)
end

function app.SetResolution(width, height)
    if switching or app.Busy() then app.Say("Grafik işlemi tamamlanınca tekrar dene."); return end
    local target = string.format("%dx%d", width, height)
    if not supports(width, height) then
        app.Say("Etkin ekran bu modu listelemiyor: " .. target .. ". Ekran kartının çözünürlük ayarlarını kontrol et.")
        return
    end
    local snapshot, why = snapshotDisplay()
    if not snapshot then app.Say(why); return end
    switching = true
    app.ApplyBenchmarkDisplay(snapshot, target, function(ok)
        if ok then
            switching = false
            app.Say("Oyunun bildirdiği tam ekran çözünürlüğü: " .. target)
        else
            app.ApplyBenchmarkDisplay(snapshot, nil, function(restored)
                switching = false
                app.Say(restored and "Çözünürlük uygulanamadı. Önceki ayarlar geri yüklendi."
                    or "Çözünürlük uygulanamadı. Video ayarlarını kontrol et.")
            end)
        end
    end)
end
