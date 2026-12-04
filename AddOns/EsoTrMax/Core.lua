EsoTrMax = {}
local app = EsoTrMax

function app.Say(message)
    d("|cEECE90[EsoTrMax]|r " .. message)
end

function app.GetFPS()
    local interval = tonumber(GetCVar("MinFrameTime.2"))
    if interval and interval > 0 then return tostring(math.floor(1 / interval + 0.5)) end
    return ""
end

function app.SetFPS(input)
    if app.Busy() then app.Say("Grafik işlemi sürüyor. Bittikten sonra tekrar dene."); return end
    local fps = tonumber(tostring(input):match("^%s*(%d+)%s*$"))
    if not fps or fps < 1 then app.Say("Pozitif bir tam sayı gir."); return end
    local interval = string.format("%.8f", 1 / fps)
    if tonumber(interval) <= 0 or math.floor(1 / tonumber(interval) + 0.5) ~= fps then
        app.Say("Bu sınır oyun ayarına kaydedilemiyor."); return
    end
    local ok = pcall(SetCVar, "MinFrameTime.2", interval)
    local current = app.GetFPS()
    if ok and current == tostring(fps) then
        app.Say("Ön plan FPS sınırı: " .. current)
        return true
    end
    app.Say("İstenen sınır: " .. fps .. " FPS. Oyunun bildirdiği sınır: " .. (current ~= "" and current or "bilinmiyor") .. ".")
end

function app.Language(code)
    if code ~= "tr" and code ~= "en" then return end
    if GetCVar("language.2") == code then return end
    SetCVar("IgnorePatcherLanguageSetting", "1")
    SetCVar("language.2", code)
end

function app.BookSize(input)
    local n = tonumber(input)
    if not n or n ~= math.floor(n) or n < 0 or n > 12 then
        app.Say("Kitap yazı boyutu için 0 ile 12 arasında bir sayı gir."); return
    end
    EsoTrMaxOptions.bookSize = n
    app.Say("Kitap yazı boyutu: +" .. n)
end

local function bookFont(title, size, style, body, textSize, ...)
    local extra = EsoTrMaxOptions.bookSize or 0
    return title, size + extra, style, body, textSize + extra, ...
end

EVENT_MANAGER:RegisterForEvent("EsoTrMaxStartup", EVENT_ADD_ON_LOADED, function(_, name)
    if name ~= "EsoTrMax" then return end
    EVENT_MANAGER:UnregisterForEvent("EsoTrMaxStartup", EVENT_ADD_ON_LOADED)
    EsoTrMaxOptions = EsoTrMaxOptions or {}
    EsoTrMaxProfile = EsoTrMaxProfile or {}
    if GetBookMediumFontInfo then
        local readFont = GetBookMediumFontInfo
        GetBookMediumFontInfo = function(...) return bookFont(readFont(...)) end
    end
    SLASH_COMMANDS["/tr"] = function() app.Language("tr") end
    SLASH_COMMANDS["/en"] = function() app.Language("en") end
    SLASH_COMMANDS["/kitap"] = app.BookSize
    SLASH_COMMANDS["/esomax"] = app.Open
    SLASH_COMMANDS["/esomaxfps"] = function(input)
        if not input or input:match("^%s*$") then
            local current = app.GetFPS()
            app.Say("Ön plan FPS sınırı: " .. (current ~= "" and current or "bilinmiyor") .. ". Değiştirmek için örnek: /esomaxfps 144")
        elseif app.SetFPS(input) then
            app.Refresh()
        end
    end
    app.RegisterSettings()
    app.Recover()
end)
