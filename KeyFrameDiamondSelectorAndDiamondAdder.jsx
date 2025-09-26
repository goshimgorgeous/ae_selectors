(function(thisObj) {
    function createUI(thisObj) {
        var win = (thisObj instanceof Panel)
            ? thisObj
            : new Window("palette", "Работа с алмазами", undefined, {resizeable: true});
            
        // Set overall window properties
        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.spacing = 10;
        win.margins = 10;
        win.preferredSize = [350, 300]; // Overall size
        
		// --- Section: Select Diamonds ---
        var selPanel = win.add("panel", undefined, "Выбрать алмазы");
        selPanel.orientation = "column";
        selPanel.alignChildren = ["fill", "top"];
        selPanel.spacing = 10;
        selPanel.margins = 10;
        
        var selGroup = selPanel.add("group");
        selGroup.orientation = "row";
        selGroup.alignChildren = ["center", "center"];
        selGroup.spacing = 10;
        selGroup.margins = 0;
        selGroup.preferredSize = [300, 100];
        
        var selLabel = selGroup.add("statictext", undefined, "Номер кадра:");
        selLabel.preferredSize = [70, 25];
        var selFrameInput = selGroup.add("edittext", undefined, "0");
        selFrameInput.preferredSize = [70, 25];
        
        var selBtn = selPanel.add("button", undefined, "Выбрать алмазы");
        selBtn.preferredSize = [70, 25];
				
        // --- Section: Add Diamonds ---
        var addPanel = win.add("panel", undefined, "Добавить алмазы");
        addPanel.orientation = "column";
        addPanel.alignChildren = ["fill", "top"];
        addPanel.spacing = 10;
        addPanel.margins = 10;
        
        // Group for label and input field
        var addGroup = addPanel.add("group");
        addGroup.orientation = "row";
        addGroup.alignChildren = ["center", "center"];
        addGroup.spacing = 10;
        addGroup.margins = 0;
        addGroup.preferredSize = [300, 100]; // Force enough width for children
        
        var addLabel = addGroup.add("statictext", undefined, "Номер кадра:");
        addLabel.preferredSize = [70, 25];
        var addFrameInput = addGroup.add("edittext", undefined, "0");
        addFrameInput.preferredSize = [70, 25];
        
        // Button for adding diamonds
        var addBtn = addPanel.add("button", undefined, "Добавить алмазы");
        addBtn.preferredSize = [70, 25];
        
        

        // --- Functionality ---
        // Add Diamonds function
        addBtn.onClick = function() {
            var comp = app.project.activeItem;
            if (!(comp && comp instanceof CompItem)) {
                alert("Пожалуйста, выберите активную композицию.");
                return;
            }
            var targetFrame = parseInt(addFrameInput.text, 10);
            if (isNaN(targetFrame)) {
                alert("Введите корректный номер кадра.");
                return;
            }
            var fps = comp.frameRate,
                targetTime = targetFrame / fps;
            // List of property names
            var names = ["Контур", "Цвет", "Непрозрачность", "Опорная точка", "Положение", "Масштаб", "Наклон", "Ось", "Наклона", "Поворот", "Ширина обводки", "Предел среза", "Длительность начала", "Длительность окончания", "Начальная ширина", "Конечная ширина", "Начальное замедление", "Конечное замедление", "Величина", "Длина волны", "Фаза"];
            app.beginUndoGroup("Добавить алмазы");
            function processProp(prop) {
                if (prop.canSetExpression && prop.numKeys > 0 && names.indexOf(prop.name) !== -1) {
                    prop.setValueAtTime(targetTime, prop.value);
                }
            }
            function traverse(group) {
                for (var i = 1; i <= group.numProperties; i++) {
                    var p = group.property(i);
                    if (p.numProperties && p.numProperties > 0) traverse(p);
                    else processProp(p);
                }
            }
            for (var i = 1; i <= comp.numLayers; i++) {
                traverse(comp.layer(i));
            }
            app.endUndoGroup();
        };

        // Select Diamonds function
        selBtn.onClick = function() {
            var comp = app.project.activeItem;
            if (!(comp && comp instanceof CompItem)) {
                alert("Пожалуйста, выберите активную композицию.");
                return;
            }
            var targetFrame = parseInt(selFrameInput.text, 10);
            if (isNaN(targetFrame)) {
                alert("Введите корректный номер кадра.");
                return;
            }
            var fps = comp.frameRate,
                targetTime = targetFrame / fps;
            app.beginUndoGroup("Выбрать алмазы");
            function selectKeyframesAtTime(propGroup) {
                for (var i = 1; i <= propGroup.numProperties; i++) {
                    var prop = propGroup.property(i);
                    if (prop.numKeys && prop.numKeys > 0) {
                        for (var k = 1; k <= prop.numKeys; k++) {
                            if (Math.abs(prop.keyTime(k) - targetTime) < (1 / fps) / 2) {
                                prop.setSelectedAtKey(k, true);
                            }
                        }
                    }
                    if (prop.propertyGroup && prop.numProperties > 0) {
                        selectKeyframesAtTime(prop);
                    }
                }
            }
            for (var i = 1; i <= comp.numLayers; i++) {
                selectKeyframesAtTime(comp.layer(i));
            }
            app.endUndoGroup();
        };

        win.layout.layout(true);
        win.layout.resize();
        return win;
    }
    
    var ui = createUI(this);
    if (ui instanceof Window) {
        ui.center();
        ui.show();
    }
})(this);
