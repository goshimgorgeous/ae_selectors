(function(thisObj) {
    function createUI(thisObj) {
        var win = (thisObj instanceof Panel)
            ? thisObj
            : new Window("palette", "Работа с алмазами", undefined, {resizeable: true});
        win.orientation = "column";
        win.alignChildren = "fill";

        // Section: Add Diamonds
        var addPanel = win.add("panel", undefined, "Добавить алмазы");
        addPanel.orientation = "column";
        addPanel.alignChildren = "fill";
        var addGroup = addPanel.add("group");
        addGroup.orientation = "row";
        addGroup.alignChildren = "center";
        addGroup.add("statictext", undefined, "Номер кадра:");
        var addFrameInput = addGroup.add("edittext", undefined, "0");
        addFrameInput.characters = 5;
        // Set minimum size to 100x100
        addFrameInput.preferredSize = [100, 100];
        var addBtn = addPanel.add("button", undefined, "Добавить алмазы");
        addBtn.preferredSize = [100, 100];

        // Section: Select Diamonds
        var selPanel = win.add("panel", undefined, "Выбрать алмазы");
        selPanel.orientation = "column";
        selPanel.alignChildren = "fill";
        var selGroup = selPanel.add("group");
        selGroup.orientation = "row";
        selGroup.alignChildren = "center";
        selGroup.add("statictext", undefined, "Номер кадра:");
        var selFrameInput = selGroup.add("edittext", undefined, "0");
        selFrameInput.characters = 5;
        selFrameInput.preferredSize = [100, 100];
        var selBtn = selPanel.add("button", undefined, "Выбрать алмазы");
        selBtn.preferredSize = [100, 100];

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
            var fps = comp.frameRate, targetTime = targetFrame / fps;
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
            var fps = comp.frameRate, targetTime = targetFrame / fps;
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
    var ui = createUI(thisObj);
    if (ui instanceof Window) {
        ui.center();
        ui.show();
    }
})(this);
