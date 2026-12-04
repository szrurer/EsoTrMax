local app = EsoTrMax
local panel, profileLabel, fpsBox, resultLabel, resolutionResultLabel, menuEntry, fromMenu
local wm = WINDOW_MANAGER

local function close()
    if not panel then return end
    panel:SetHidden(true)
    if not fromMenu and not SCENE_MANAGER:IsShowing("gameMenuInGame") then SetGameCameraUIMode(false) end
    fromMenu = false
end

local function label(parent, x, y, font, width)
    local c = wm:CreateControl(nil, parent, CT_LABEL)
    c:SetAnchor(TOPLEFT, parent, TOPLEFT, x, y)
    c:SetFont(font)
    c:SetWidth(width)
    return c
end

local function button(parent, x, y, width, text, click)
    local c = wm:CreateControlFromVirtual(nil, parent, "ZO_DefaultButton")
    c:SetAnchor(TOPLEFT, parent, TOPLEFT, x, y)
    c:SetDimensions(width, 34)
    c:SetText(text)
    c:SetHandler("OnClicked", click)
    return c
end

function app.Refresh()
    if not panel or panel:IsHidden() then return end
    local p = app.GetProfile()
    profileLabel:SetText("Grafik profili: " .. (p == "off" and "Kapalı" or p == "1440pQuality" and "1440p Kalite" or p))
    resultLabel:SetText(app.Result())
    resolutionResultLabel:SetText(app.ResolutionResult())
    if not fpsBox:HasFocus() then fpsBox:SetText(app.GetFPS()) end
end

local function create()
    panel = wm:CreateTopLevelWindow("EsoTrMaxSettings")
    panel:SetDimensions(600, 586)
    panel:SetAnchor(CENTER, GuiRoot, CENTER, 0, 0)
    panel:SetDrawTier(DT_HIGH)
    panel:SetMouseEnabled(true)
    panel:SetHidden(true)
    local background = wm:CreateControl(nil, panel, CT_BACKDROP)
    background:SetAnchorFill(panel)
    background:SetCenterColor(0.055, 0.065, 0.075, 0.98)
    background:SetEdgeColor(0.44, 0.36, 0.22, 1)
    label(panel, 24, 16, "ZoFontWinH2", 350):SetText("EsoTrMax")
    button(panel, 456, 14, 120, "Kapat", function()
        local inMenu = fromMenu
        close()
        if inMenu then SCENE_MANAGER:ShowBaseScene() end
    end)
    profileLabel = label(panel, 24, 72, "ZoFontWinH4", 530)
    local modes = { { "Kapalı", "off" }, { "1080p", "1080p" }, { "1440p", "1440p" }, { "1440p Kalite", "1440pQuality" } }
    for i, mode in ipairs(modes) do
        local value = mode[2]
        button(panel, 24 + (i-1)*140, 110, 134, mode[1], function()
            if not app.Busy() and not app.ResolutionBusy() then app.SetProfile(value); app.Refresh() end
        end)
    end
    label(panel, 24, 168, "ZoFontGame", 230):SetText("Ön plan FPS sınırı")
    local field = wm:CreateControlFromVirtual(nil, panel, "ZO_EditBackdrop")
    field:SetAnchor(TOPLEFT, panel, TOPLEFT, 250, 160)
    field:SetDimensions(100, 36)
    fpsBox = wm:CreateControlFromVirtual(nil, field, "ZO_DefaultEditForBackdrop")
    fpsBox:ClearAnchors()
    fpsBox:SetAnchor(TOPLEFT, field, TOPLEFT, 4, 2)
    fpsBox:SetAnchor(BOTTOMRIGHT, field, BOTTOMRIGHT, -4, -2)
    fpsBox:SetFont("ZoFontGame")
    fpsBox:SetMouseEnabled(true)
    fpsBox:SetTextType(TEXT_TYPE_NUMERIC_UNSIGNED_INT)
    fpsBox:SetMaxInputChars(8)
    local function saveFPS()
        if app.SetFPS(fpsBox:GetText()) then
            fpsBox:LoseFocus()
            app.Refresh()
        end
    end
    fpsBox:SetHandler("OnEnter", saveFPS)
    button(panel, 368, 160, 154, "FPS kaydet", saveFPS)
    button(panel, 24, 214, 218, "FPS karşılaştır", function()
        if app.ResolutionBusy() then return end
        app.Compare()
        if not fromMenu then close() end
    end)
    button(panel, 252, 214, 320, "2K–4K FPS testi", function()
        if app.ResolutionBusy() then return end
        local inMenu = fromMenu
        app.Compare(true)
        close()
        if inMenu then SCENE_MANAGER:ShowBaseScene() end
    end)
    resultLabel = label(panel, 24, 263, "ZoFontGame", 550)
    label(panel, 24, 391, "ZoFontGame", 180):SetText("Tam ekran çözünürlüğü")
    button(panel, 205, 382, 170, "2K (2560×1440)", function() app.SetResolution(2560, 1440) end)
    button(panel, 382, 382, 190, "4K (3840×2160)", function() app.SetResolution(3840, 2160) end)
    resolutionResultLabel = label(panel, 24, 432, "ZoFontGame", 550)
    button(panel, 24, 524, 130, "Türkçe", function() app.Language("tr") end)
    button(panel, 164, 524, 130, "English", function() app.Language("en") end)
end

app.PanelVisible = function() return panel and not panel:IsHidden() end

local function open(inMenu)
    if not panel then create() end
    fromMenu = inMenu
    panel:SetHidden(false)
    if not inMenu then SetGameCameraUIMode(true) end
    app.Refresh()
end

function app.Open()
    if app.PanelVisible() then close() else open(false) end
end

function app.RegisterSettings()
    if not KEYBOARD_OPTIONS or not ZO_GameMenu_AddSettingPanel then return end
    local id = KEYBOARD_OPTIONS.currentPanelId
    KEYBOARD_OPTIONS.currentPanelId = id + 1
    KEYBOARD_OPTIONS.panelNames[id] = "EsoTrMax"
    KEYBOARD_OPTIONS.controlTable[id] = {}
    menuEntry = { id = id, name = "EsoTrMax", callback = function()
        KEYBOARD_OPTIONS:ChangePanels(id)
        open(true)
    end, unselectedCallback = function()
        if fromMenu then close() end
    end }
    ZO_GameMenu_AddSettingPanel(menuEntry)
    local scene = SCENE_MANAGER:GetScene("gameMenuInGame")
    if scene then scene:RegisterCallback("StateChange", function(_, state)
        if state == SCENE_HIDING and fromMenu then close() end
    end) end
end
