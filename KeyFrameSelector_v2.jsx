(function(thisObj) {
    function createUI(thisObj) {
        var win = (thisObj instanceof Panel) 
            ? thisObj 
            : new Window("palette", "Работа с алмазами", undefined, {resizeable: true});
        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.spacing = 10;
        win.margins = 10;
        win.preferredSize = [400, 500];

// Panel: Выбрать алмазы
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
        selGroup.add("statictext", undefined, "Номер кадра:");
        var selFrameInput = selGroup.add("edittext", undefined, "0");
        selFrameInput.preferredSize = [70, 25];
        var selBtn = selPanel.add("button", undefined, "Выбрать алмазы");
        selBtn.preferredSize = [70, 25];

        // Panel: Добавить алмазы
        var addPanel = win.add("panel", undefined, "Добавить алмазы");
        addPanel.orientation = "column";
        addPanel.alignChildren = ["fill", "top"];
        addPanel.spacing = 10;
        addPanel.margins = 10;
        var addGroup = addPanel.add("group");
        addGroup.orientation = "row";
        addGroup.alignChildren = ["center", "center"];
        addGroup.spacing = 10;
        addGroup.margins = 0;
        addGroup.preferredSize = [300, 100];
        addGroup.add("statictext", undefined, "Номер кадра:");
        var addFrameInput = addGroup.add("edittext", undefined, "0");
        addFrameInput.preferredSize = [70, 25];
        var addBtn = addPanel.add("button", undefined, "Добавить алмазы");
        addBtn.preferredSize = [70, 25];
        
        // Panel: Дублировать алмазы
        var dupPanel = win.add("panel", undefined, "Дублировать алмазы");
        dupPanel.orientation = "column";
        dupPanel.alignChildren = ["fill", "top"];
        dupPanel.spacing = 10;
        dupPanel.margins = 10;
        // Source frame group
        var dupSrcGroup = dupPanel.add("group");
        dupSrcGroup.orientation = "row";
        dupSrcGroup.alignChildren = ["center", "center"];
        dupSrcGroup.spacing = 10;
        dupSrcGroup.margins = 0;
        dupSrcGroup.preferredSize = [300, 100];
        dupSrcGroup.add("statictext", undefined, "Исходный кадр:");
        var dupSrcInput = dupSrcGroup.add("edittext", undefined, "0");
        dupSrcInput.preferredSize = [70, 25];
        // Destination frame group
        var dupDstGroup = dupPanel.add("group");
        dupDstGroup.orientation = "row";
        dupDstGroup.alignChildren = ["center", "center"];
        dupDstGroup.spacing = 10;
        dupDstGroup.margins = 0;
        dupDstGroup.preferredSize = [300, 100];
        dupDstGroup.add("statictext", undefined, "Целевой кадр:");
        var dupDstInput = dupDstGroup.add("edittext", undefined, "0");
        dupDstInput.preferredSize = [70, 25];
        // Duplicate button
        var dupBtn = dupPanel.add("button", undefined, "Дублировать алмазы");
        dupBtn.preferredSize = [70, 25];

        // Common list of property names
        var names = ["Контур", "Цвет", "Непрозрачность", "Опорная точка", "Положение", "Масштаб", "Наклон", "Ось", "Наклона", "Поворот", "Ширина обводки", "Предел среза", "Длительность начала", "Длительность окончания", "Начальная ширина", "Конечная ширина", "Начальное замедление", "Конечное замедление", "Величина", "Длина волны", "Фаза"];

        // Функция: Добавить алмазы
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

        // Функция: Выбрать алмазы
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

        // Функция: Дублировать алмазы
        dupBtn.onClick = function() {
            var comp = app.project.activeItem;
            if (!(comp && comp instanceof CompItem)) {
                alert("Пожалуйста, выберите активную композицию.");
                return;
            }
            var srcFrame = parseInt(dupSrcInput.text, 10),
                dstFrame = parseInt(dupDstInput.text, 10);
            if (isNaN(srcFrame) || isNaN(dstFrame)) {
                alert("Введите корректные номера кадров.");
                return;
            }
            var fps = comp.frameRate,
                srcTime = srcFrame / fps,
                dstTime = dstFrame / fps;
            app.beginUndoGroup("Дублировать алмазы");
            function duplicateDiamond(prop) {
                if (prop.canSetExpression && prop.numKeys > 0 && names.indexOf(prop.name) !== -1) {
                    for (var k = 1; k <= prop.numKeys; k++) {
                        if (Math.abs(prop.keyTime(k) - srcTime) < (1 / fps) / 2) {
                            prop.setValueAtTime(dstTime, prop.valueAtTime(srcTime, false));
                        }
                    }
                }
            }
            function traverseDup(group) {
                for (var i = 1; i <= group.numProperties; i++) {
                    var p = group.property(i);
                    if (p.numProperties && p.numProperties > 0) traverseDup(p);
                    else duplicateDiamond(p);
                }
            }
            for (var i = 1; i <= comp.numLayers; i++) {
                traverseDup(comp.layer(i));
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
