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

function app.SetResolution(width, height)
    if switching or app.Busy() then app.Say("Grafik işlemi tamamlanınca tekrar dene."); return end
    local target = string.format("%dx%d", width, height)
    if not supports(width, height) then
        app.Say("Etkin ekran bu modu listelemiyor: " .. target .. ". Ekran kartının çözünürlük ayarlarını kontrol et.")
        return
    end
    local previousMode = GetSetting(graphics, fullscreen)
    local previousSize = GetSetting(graphics, resolution)
    if not previousSize or not tonumber(previousMode) or not exclusive then
        app.Say("Mevcut görüntü modu okunamadı.")
        return
    end
    local changeMode = tonumber(previousMode) ~= exclusive
    switching = true
    local function apply(id, value)
        SetSetting(graphics, id, tostring(value))
        ApplySettings()
    end
    local function check(ready, complete, remaining)
        if ready() then complete(); return end
        if remaining > 0 then
            zo_callLater(function() check(ready, complete, remaining - 1) end, 250)
        else
            if GetSetting(graphics, resolution) ~= previousSize then apply(resolution, previousSize) end
            if changeMode then apply(fullscreen, previousMode) end
            switching = false
            app.Say("Çözünürlük uygulanamadı. Önceki ekran ayarları yeniden istendi.")
        end
    end
    if changeMode then apply(fullscreen, exclusive) end
    check(function()
        return tonumber(GetSetting(graphics, fullscreen)) == exclusive and not IsGameInWindowedMode()
    end, function()
        if GetSetting(graphics, resolution) ~= target then apply(resolution, target) end
        check(function() return GetSetting(graphics, resolution) == target end, function()
            switching = false
            app.Say("Oyunun bildirdiği tam ekran çözünürlüğü: " .. target)
        end, 16)
    end, 16)
end
