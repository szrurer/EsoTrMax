local profileSettings = {
    { key = "PLANAR_WATER_REFLECTION_QUALITY", label = "Düzlemsel su yansımaları", id = GRAPHICS_SETTING_PLANAR_WATER_REFLECTION_QUALITY, limit1080 = PLANAR_WATER_REFLECTION_QUALITY_OFF or 0, limit = PLANAR_WATER_REFLECTION_QUALITY_MEDIUM or 2, quality = PLANAR_WATER_REFLECTION_QUALITY_HIGH or 3 },
    { key = "SCREENSPACE_WATER_REFLECTION_QUALITY", label = "Ekran alanı su yansımaları", id = GRAPHICS_SETTING_SCREENSPACE_WATER_REFLECTION_QUALITY, limit1080 = SCREENSPACE_WATER_REFLECTION_QUALITY_LOW or 1, limit = SCREENSPACE_WATER_REFLECTION_QUALITY_MEDIUM or 2, quality = SCREENSPACE_WATER_REFLECTION_QUALITY_ULTRA or 4 },
    { key = "DEPTH_OF_FIELD_MODE", label = "Alan derinliği", id = GRAPHICS_SETTING_DEPTH_OF_FIELD_MODE, limit1080 = DEPTH_OF_FIELD_MODE_OFF or 0, limit = DEPTH_OF_FIELD_MODE_OFF or 0 },
}

local function NumericSetting(fn, ...)
    local ok, raw = pcall(fn, ...)
    local n = ok and tonumber(raw)
    if n and n >= 0 and n == math.floor(n) then return n end
end

local function ReadProfileValue(s)
    if s.id ~= nil then
        local n = NumericSetting(GetSetting, SETTING_TYPE_GRAPHICS, s.id)
        if n ~= nil then return n end
    end
    return NumericSetting(GetCVar, s.key)
end

local function ProfileState()
    local state, desktop = EsoTrMaxProfile, EsoTrMaxDesktopProfile
    if desktop and desktop.token ~= state.desktopToken then
        state.desktopToken = desktop.token
        state.alternate = nil
        if desktop.original then
            state.original, state.profile = desktop.original, "1440p"
        else
            state.original, state.profile = nil, nil
        end
    end
    return state
end

local profileBusy = false
local function RefreshProfileControl()
    if EsoTrMax.Refresh then EsoTrMax.Refresh() end
end

-- First use the video menu API. Check on later frames, then try the matching
-- client variable only for settings the video menu has not applied.
local function ApplyProfileValues(changes, field, done)
    if #changes == 0 then done(); return end
    for _, item in ipairs(changes) do
        local s = item.setting
        if s.id ~= nil then
            pcall(SetSetting, SETTING_TYPE_GRAPHICS, s.id, tostring(item[field]))
        end
    end
    pcall(ApplySettings)
    local function verify(attempt)
        local failed, actual
        for _, item in ipairs(changes) do
            local s = item.setting
            local value = ReadProfileValue(s)
            if value ~= item[field] then
                failed, actual = item, value
                if attempt == 4 and NumericSetting(GetCVar, s.key) ~= nil then
                    pcall(SetCVar, s.key, tostring(item[field]))
                end
            end
        end
        if not failed then done(); return end
        if attempt == 4 then pcall(ApplySettings) end
        if attempt == 10 then done(failed, actual); return end
        zo_callLater(function() verify(attempt + 1) end, 150)
    end
    zo_callLater(function() verify(1) end, 150)
end

local function CurrentProfile()
    local state = ProfileState()
    if not state.original then return "off" end
    return state.profile or "1440p"
end

local function ProfileTarget(setting, profile, baseline)
    if profile == "1440pQuality" then return math.max(baseline, setting.quality or baseline) end
    if profile == "off" then return baseline end
    return math.min(baseline, profile == "1080p" and setting.limit1080 or setting.limit)
end

local function ProfileBaseline(state, oldProfile, setting, current)
    local original = state.original and state.original[setting.key]
    if original ~= nil and (current == ProfileTarget(setting, oldProfile, original)
            or (state.alternate and current == state.alternate[setting.key])) then
        return original
    end
    return current
end

local function SetGraphicsProfile(profile)
    if profileBusy or ProfileState().benchRestore then return end
    if profile ~= "off" and profile ~= "1080p" and profile ~= "1440p" and profile ~= "1440pQuality" then return end
    local state = ProfileState()
    local oldProfile = CurrentProfile()
    if profile == oldProfile and not state.alternate then return end
    local previous, oldAlternate = state.original, state.alternate
    local snapshot, changes, alternate = {}, {}, {}
    for _, s in ipairs(profileSettings) do
        local value = ReadProfileValue(s)
        if value == nil then
            d("EsoTrMax: " .. s.label .. " ayarı okunamadı.")
            return
        end
        local baseline = ProfileBaseline(state, oldProfile, s, value)
        snapshot[s.key] = baseline
        local target = ProfileTarget(s, profile, baseline)
        if value ~= target then
            changes[#changes + 1] = { setting = s, before = value, target = target }
            alternate[s.key] = value
        end
    end
    profileBusy = true
    if profile ~= "off" then
        -- A UI reload can interrupt the batch with some settings on either preset.
        state.original, state.profile, state.alternate = snapshot, profile, alternate
    end
    ApplyProfileValues(changes, "target", function(failed, actual)
        if failed then
            local message = "EsoTrMax: " .. failed.setting.label .. " uygulanamadı (istenen " ..
                failed.target .. ", oyundan okunan " .. tostring(actual or "?") .. ")."
            ApplyProfileValues(changes, "before", function(rollbackFailure)
                if rollbackFailure then
                    message = message .. " Önceki değerler saklandı. Geri yüklemek için Kapalı seçeneğini seç."
                else
                    state.original, state.profile, state.alternate = previous, oldProfile, oldAlternate
                end
                profileBusy = false
                RefreshProfileControl()
                d(message)
            end)
            return
        end
        if profile == "off" then


            state.original, state.profile = nil, nil
        end
        state.alternate = nil
        profileBusy = false
        RefreshProfileControl()
    end)
end
local benchEvent = "EsoTrMaxCompare"
local bench, status
local warmupMs, sampleMs = 3000, 15000
local resolutionSizes = { ["2K"] = "2560x1440", ["4K"] = "3840x2160" }

local function FormatResolutionResult(result)
    if not result then return "" end
    local a, b = result["2K"], result["4K"]
    local text = string.format("2K: %.1f FPS   |   4K: %.1f FPS\n4K farkı: %+.1f FPS (2K’ya göre %%%+.1f)", a, b, b-a, 100*(b-a)/a)
    if result.cap then text = text .. " · Sınır: " .. result.cap .. " FPS" end
    return text
end

local function FormatBenchmark(result)
    local a, b = result["1080p"], result["1440p"]
    local delta = a - b
    local text = string.format("1080p: %.1f FPS   |   1440p: %.1f FPS\n1080p farkı: %+.1f FPS (%%%+.1f, 1440p'ye göre).",
        a, b, delta, 100 * delta / b)
    if result.identical then
        text = text .. " Bu sahnede iki profil için uygulanan ayarlar aynıydı."
    end
    if result.cap then text = text .. " Ölçüm sırasındaki FPS sınırı: " .. result.cap .. "." end
    return text
end

local function BenchmarkText()
    local result = ProfileState().lastFPSComparison
    local text = status or "Aynı yerde durup aynı yöne bak. Karşılaştırmayı başlattıktan sonra menüyü kapat."
    if result then text = text .. "\nSon ölçüm · " .. FormatBenchmark(result) end
    return text
end

local function BenchmarkStatus(text)
    status = text
    RefreshProfileControl()
end

local function ApplyBenchValues(values, done)
    local changes = {}
    for _, s in ipairs(profileSettings) do
        if ReadProfileValue(s) ~= values[s.key] then
            changes[#changes + 1] = { setting = s, target = values[s.key] }
        end
    end
    ApplyProfileValues(changes, "target", done)
end

local function FinishBenchmark(reason)
    EVENT_MANAGER:UnregisterForUpdate(benchEvent)
    EVENT_MANAGER:UnregisterForEvent(benchEvent, EVENT_PLAYER_DEACTIVATED)
    local state = ProfileState()
    local run = bench
    if run.restoring then return end
    run.restoring = true
    local function complete(failed)
        if failed then
            reason = "Önceki ayar geri yüklenemedi: " .. failed.setting.label .. ". Yeniden denemek için karşılaştırma düğmesine bas."
        else
            state.benchRestore, state.resolutionRestore = nil, nil
            if not reason then
                if run.displayTest then state.lastResolutionFPS = run.result else state.lastFPSComparison = run.result end
            end
        end
        bench, profileBusy = nil, false
        BenchmarkStatus(reason or "Ölçüm tamamlandı. Önceki ayarlar geri yüklendi.")
        RefreshProfileControl()
        d("EsoTrMax: " .. (reason or (run.displayTest and FormatResolutionResult(run.result) or FormatBenchmark(run.result))))
    end
    if state.resolutionRestore then
        EsoTrMax.ApplyBenchmarkDisplay(state.resolutionRestore, nil, function(ok)
            if ok then complete() else complete({ setting = { label = "ekran modu ve çözünürlük" } }) end
        end)
    elseif state.benchRestore then ApplyBenchValues(state.benchRestore, complete) else complete() end
end

local function CancelBenchmark()
    if not bench or bench.restoring then return end
    bench.cancelled = true
    if not bench.applying then FinishBenchmark("FPS ölçümü iptal edildi.") end
end

local function BeginBenchPhase(run, profile)
    local state = ProfileState()
    if run.displayTest and not state.resolutionRestore then
        local snapshot, why = EsoTrMax.BenchmarkDisplaySnapshot()
        if not snapshot then FinishBenchmark(why); return end
        state.resolutionRestore = snapshot
    elseif not run.displayTest and not state.benchRestore then
        local snapshot = {}
        run.targets = { ["1080p"] = {}, ["1440p"] = {} }
        local old = CurrentProfile()
        run.result.identical = true
        for _, s in ipairs(profileSettings) do
            local value = ReadProfileValue(s)
            if value == nil then FinishBenchmark(s.label .. " okunamadı."); return end
            snapshot[s.key] = value
            local baseline = ProfileBaseline(state, old, s, value)
            local a = ProfileTarget(s, "1080p", baseline)
            local b = ProfileTarget(s, "1440p", baseline)
            run.targets["1080p"][s.key], run.targets["1440p"][s.key] = a, b
            if a ~= b then run.result.identical = false end
        end
        state.benchRestore = snapshot
    end
    if not run.profile then
        run.cap = EsoTrMax.GetFPS()
        if run.cap ~= "" then run.result.cap = run.cap end
    end
    run.profile, run.applying = profile, true
    local function applied(failed)
        run.applying = false
        if run.cancelled then CancelBenchmark(); return end
        if failed then FinishBenchmark(failed .. " uygulanamadı. Ölçüm iptal edildi."); return end
        run.readyAt = GetFrameTimeMilliseconds() + warmupMs
        run.start, run.frames = nil, 0
        BenchmarkStatus(profile .. " ölçümü başlıyor. Aynı yöne bakmaya devam et.")
        d("EsoTrMax: " .. status)
    end
    if run.displayTest then
        EsoTrMax.ApplyBenchmarkDisplay(state.resolutionRestore, resolutionSizes[profile], function(ok)
            if ok then applied() else applied(profile) end
        end)
    else
        ApplyBenchValues(run.targets[profile], function(failed) applied(failed and failed.setting.label) end)
    end
end

local function BenchmarkFrame()
    local run = bench
    if not run or run.restoring then return end
    local now = GetFrameTimeMilliseconds()
    if not SCENE_MANAGER:IsShowing("hud") or (EsoTrMax.PanelVisible and EsoTrMax.PanelVisible()) then
        if run.profile or now >= run.deadline then CancelBenchmark() end
        return
    end
    if not run.profile then BeginBenchPhase(run, run.displayTest and "2K" or "1080p"); return end
    if run.applying or now < run.readyAt then return end
    if run.displayTest and (not run.nextCheck or now >= run.nextCheck or (run.start and now-run.start >= sampleMs)) then
        if not EsoTrMax.BenchmarkDisplayMatches(ProfileState().resolutionRestore, resolutionSizes[run.profile])
            or EsoTrMax.GetFPS() ~= run.cap then FinishBenchmark("Ekran ayarı veya FPS sınırı değişti. Ölçüm iptal edildi."); return end
        run.nextCheck = now + 500
    end
    if not run.start then run.start, run.last = now, now; return end
    if now == run.last then return end
    run.frames, run.last = run.frames + 1, now
    local elapsed = now - run.start
    if elapsed < sampleMs then return end
    if EsoTrMax.GetFPS() ~= run.cap then FinishBenchmark("FPS sınırı değişti. Ölçüm iptal edildi."); return end
    run.result[run.profile] = 1000 * run.frames / elapsed
    if run.profile == "2K" then BeginBenchPhase(run, "4K")
    elseif run.profile == "1080p" then BeginBenchPhase(run, "1440p") else FinishBenchmark() end
end

local function CompareFPS(displayTest)
    if bench then CancelBenchmark(); return end
    if profileBusy or EsoTrMax.ResolutionBusy() then return end
    profileBusy = true
    bench = { displayTest = displayTest, result = {}, deadline = GetFrameTimeMilliseconds() + 60000 }
    if ProfileState().benchRestore or ProfileState().resolutionRestore then
        FinishBenchmark("Yarım kalan ölçümden önceki ayarlar geri yüklendi.")
        return
    end
    BenchmarkStatus("Menüyü kapatıp oyuna dön. Aynı yerde, aynı yöne bak. Menüyü yeniden açarsan ölçüm iptal olur.")
    RefreshProfileControl()
    EVENT_MANAGER:RegisterForEvent(benchEvent, EVENT_PLAYER_DEACTIVATED, CancelBenchmark)
    EVENT_MANAGER:RegisterForUpdate(benchEvent, 0, BenchmarkFrame)
end

local function RecoverBenchmark()
    if not EsoTrMaxProfile or not (EsoTrMaxProfile.benchRestore or EsoTrMaxProfile.resolutionRestore) then return end
    EVENT_MANAGER:RegisterForEvent(benchEvent, EVENT_PLAYER_ACTIVATED, function()
        EVENT_MANAGER:UnregisterForEvent(benchEvent, EVENT_PLAYER_ACTIVATED)
        if not bench and not profileBusy and (ProfileState().benchRestore or ProfileState().resolutionRestore) then CompareFPS() end
    end)
end


EsoTrMax.GetProfile = CurrentProfile
EsoTrMax.SetProfile = SetGraphicsProfile
EsoTrMax.Compare = CompareFPS
EsoTrMax.Result = BenchmarkText
EsoTrMax.ResolutionResult = function() return FormatResolutionResult(ProfileState().lastResolutionFPS) end
EsoTrMax.Recover = RecoverBenchmark
EsoTrMax.Busy = function() return profileBusy or ProfileState().benchRestore ~= nil or ProfileState().resolutionRestore ~= nil end
