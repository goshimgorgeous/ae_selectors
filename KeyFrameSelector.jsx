(function(thisObj) {
    function createUI(thisObj) {
        // If thisObj is a panel, use it; otherwise create a new palette window.
        var win = (thisObj instanceof Panel) ? thisObj : new Window("palette", "Выбор ключевых кадров", undefined, {resizeable: true});
        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        
        // Create an input group for entering the frame number.
        var inputGroup = win.add("group");
        inputGroup.orientation = "row";
        inputGroup.alignChildren = ["left", "center"];
        inputGroup.add("statictext", undefined, "Номер кадра:");
        var frameInput = inputGroup.add("edittext", undefined, "0");
        frameInput.characters = 5;
        
        // Create the button to trigger keyframe selection.
        var selectBtn = win.add("button", undefined, "Выбрать ключевые кадры");
        
        selectBtn.onClick = function() {
            var comp = app.project.activeItem;
            if (!(comp && comp instanceof CompItem)) {
                alert("Пожалуйста, выберите активную композицию.");
                return;
            }
            var targetFrame = parseInt(frameInput.text, 10);
            if (isNaN(targetFrame)) {
                alert("Введите корректный номер кадра.");
                return;
            }
            var fps = comp.frameRate;
            var targetTime = targetFrame / fps;
            
            app.beginUndoGroup("Выбор ключевых кадров на кадре");
            
            // Recursively search properties for keyframes at the target time.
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
            
            // Iterate through each layer in the active comp.
            for (var i = 1; i <= comp.numLayers; i++) {
                selectKeyframesAtTime(comp.layer(i));
            }
            
            app.endUndoGroup();
        };
        
        // Force the UI to update.
        win.layout.layout(true);
        win.layout.resize();
        
        return win;
    }
    
    var myUI = createUI(this);
    if (myUI instanceof Window) {
        myUI.center();
        myUI.show();
    }
})(this);
