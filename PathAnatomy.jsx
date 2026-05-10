#target illustrator

(function () {
    "use strict";

    // ============================================================
    // CONSTANTS  — shapes: 0=Circle 1=Square 2=Diamond 3=Plus 4=X
    // ============================================================
    var ANC_SHAPE_LABELS = ["Circle","Square","Diamond","Plus / Cross","X Mark"];
    var HND_SHAPE_LABELS = ["Target (Bullseye)","Square","Diamond","Arrow Tip","Dash / Bar"];
    var ANC_STYLE_LABELS = ["Filled","Outline","Both"];
    var HND_STYLE_LABELS = ["Filled","Outline","Both"];
    var HND_MODE_LABELS  = ["All Handles","Curved Only"];

    // ============================================================
    // BUILT-IN PRESETS
    // ============================================================
    var BUILTIN_PRESETS = {
        "Dark Blueprint":{
            bgColor:"0B0F14",bgOpacity:100,showBg:true,
            fillColor:"2A3442",fillOpacity:35,showFill:true,
            outlineColor:"4FD1C5",outlineOpacity:100,showOutline:true,
            anchorColor:"4FD1C5",anchorOpacity:100,
            handleColor:"4FD1C5",handleOpacity:100,
            gridColor:"1A2230",gridOpacity:50,showGrid:true,
            anchorShapeIdx:1,anchorStyle:"Filled",anchorSize:6,showAnchors:true,
            handleShapeIdx:0,handleStyle:"Outline",epSize:5,lineTk:1,epStroke:1,
            handleMode:"All Handles",showHandles:true,
            gridSpacing:24,majorEvery5:true,outlineWeight:1
        },
        "Light Blueprint":{
            bgColor:"EFF3FB",bgOpacity:100,showBg:true,
            fillColor:"C5D4F0",fillOpacity:50,showFill:true,
            outlineColor:"1A56DB",outlineOpacity:100,showOutline:true,
            anchorColor:"1A56DB",anchorOpacity:100,
            handleColor:"0E9F6E",handleOpacity:100,
            gridColor:"A4BCDB",gridOpacity:40,showGrid:true,
            anchorShapeIdx:1,anchorStyle:"Both",anchorSize:6,showAnchors:true,
            handleShapeIdx:0,handleStyle:"Outline",epSize:5,lineTk:1,epStroke:1,
            handleMode:"All Handles",showHandles:true,
            gridSpacing:24,majorEvery5:true,outlineWeight:1
        },
        "Neon Dark":{
            bgColor:"0D0D0D",bgOpacity:100,showBg:true,
            fillColor:"1A1A2E",fillOpacity:50,showFill:true,
            outlineColor:"FF007F",outlineOpacity:100,showOutline:true,
            anchorColor:"FF007F",anchorOpacity:100,
            handleColor:"00FFFF",handleOpacity:100,
            gridColor:"1A1A2E",gridOpacity:60,showGrid:true,
            anchorShapeIdx:2,anchorStyle:"Filled",anchorSize:7,showAnchors:true,
            handleShapeIdx:2,handleStyle:"Filled",epSize:5,lineTk:1,epStroke:1,
            handleMode:"Curved Only",showHandles:true,
            gridSpacing:20,majorEvery5:true,outlineWeight:1.5
        },
        "Sketch":{
            bgColor:"F5F0E8",bgOpacity:100,showBg:true,
            fillColor:"E8DCC8",fillOpacity:40,showFill:true,
            outlineColor:"2C1A0E",outlineOpacity:85,showOutline:true,
            anchorColor:"2C1A0E",anchorOpacity:100,
            handleColor:"8B4513",handleOpacity:100,
            gridColor:"C4B59A",gridOpacity:50,showGrid:true,
            anchorShapeIdx:1,anchorStyle:"Filled",anchorSize:5,showAnchors:true,
            handleShapeIdx:0,handleStyle:"Outline",epSize:4,lineTk:0.75,epStroke:1,
            handleMode:"All Handles",showHandles:true,
            gridSpacing:16,majorEvery5:false,outlineWeight:1
        },
        "Wireframe":{
            bgColor:"FFFFFF",bgOpacity:100,showBg:true,
            fillColor:"FFFFFF",fillOpacity:0,showFill:false,
            outlineColor:"000000",outlineOpacity:100,showOutline:true,
            anchorColor:"000000",anchorOpacity:100,
            handleColor:"666666",handleOpacity:100,
            gridColor:"DDDDDD",gridOpacity:100,showGrid:false,
            anchorShapeIdx:1,anchorStyle:"Outline",anchorSize:6,showAnchors:true,
            handleShapeIdx:1,handleStyle:"Outline",epSize:4,lineTk:0.5,epStroke:0.5,
            handleMode:"Curved Only",showHandles:true,
            gridSpacing:20,majorEvery5:false,outlineWeight:0.5
        }
    };
    var BUILTIN_NAMES = [];
    for (var _bp in BUILTIN_PRESETS) BUILTIN_NAMES.push(_bp);

    // ============================================================
    // USER PRESET PERSISTENCE
    // ============================================================
    function getPresetFile() {
        return new File((new File($.fileName)).path + "/PathAnatomy_Presets.json");
    }
    function toJSON(o) {
        if (o===null||o===undefined) return "null";
        if (typeof o==="boolean")  return o?"true":"false";
        if (typeof o==="number")   return isNaN(o)?"null":String(o);
        if (typeof o==="string")   return '"'+o.replace(/\\/g,"\\\\").replace(/"/g,'\\"')+'"';
        if (o instanceof Array)    { var a=[]; for(var i=0;i<o.length;i++) a.push(toJSON(o[i])); return "["+a.join(",")+"]"; }
        var p=[]; for(var k in o) if(o.hasOwnProperty(k)) p.push(toJSON(k)+":"+toJSON(o[k]));
        return "{"+p.join(",")+"}";
    }
    function loadUserPresets() {
        try { var f=getPresetFile(); if(!f.exists) return {}; f.encoding="UTF-8"; f.open("r"); var c=f.read(); f.close(); return(c&&c.length>2)?eval("("+c+")"):{}; }
        catch(e) { return {}; }
    }
    function saveUserPresets(up) {
        try { var f=getPresetFile(); f.encoding="UTF-8"; f.open("w"); f.write(toJSON(up)); f.close(); }
        catch(e) { alert("Could not save presets:\n"+e.message); }
    }

    // ============================================================
    // COLOR UTILITIES
    // ============================================================
    function hexToRGB(hex) {
        hex=hex.replace(/^#/,""); if(hex.length===3) hex=hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
        return{r:parseInt(hex.substr(0,2),16)||0,g:parseInt(hex.substr(2,2),16)||0,b:parseInt(hex.substr(4,2),16)||0};
    }
    function mkColor(hex) { var rgb=hexToRGB(hex); var c=new RGBColor(); c.red=rgb.r;c.green=rgb.g;c.blue=rgb.b; return c; }
    function noColor()    { return new NoColor(); }
    function toHex2(n)    { var h=Math.max(0,Math.min(255,Math.round(n))).toString(16); return h.length<2?"0"+h:h; }
    function rgbToHex(r,g,b) { return (toHex2(r)+toHex2(g)+toHex2(b)).toUpperCase(); }

    function hsbToRGB(h,s,b) {
        s/=100; b/=100;
        if(s===0){var v=Math.round(b*255);return{r:v,g:v,b:v};}
        var i=Math.floor(h/60)%6, f=(h/60)-Math.floor(h/60);
        var p=b*(1-s),q=b*(1-s*f),t=b*(1-s*(1-f)),r,g,bv;
        if(i===0){r=b;g=t;bv=p;}else if(i===1){r=q;g=b;bv=p;}
        else if(i===2){r=p;g=b;bv=t;}else if(i===3){r=p;g=q;bv=b;}
        else if(i===4){r=t;g=p;bv=b;}else{r=b;g=p;bv=q;}
        return{r:Math.round(r*255),g:Math.round(g*255),b:Math.round(bv*255)};
    }
    function rgbToHSB(r,g,b) {
        r/=255;g/=255;b/=255;
        var max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,h=0,s=(max===0)?0:d/max,bv=max;
        if(d>0){ if(max===r)h=60*(((g-b)/d)%6); else if(max===g)h=60*((b-r)/d+2); else h=60*((r-g)/d+4); if(h<0)h+=360; }
        return{h:Math.round(h),s:Math.round(s*100),b:Math.round(bv*100)};
    }

    // ============================================================
    // CUSTOM COLOR PICKER  (HSB + RGB + Hex + live swatch)
    // ============================================================
    function showColorPicker(initialHex) {
        initialHex=(initialHex||"FFFFFF").replace(/^#/,"");
        var initRGB=hexToRGB(initialHex), initHSB=rgbToHSB(initRGB.r,initRGB.g,initRGB.b);

        var pd=new Window("dialog","Color Picker");
        pd.orientation="column"; pd.alignChildren=["fill","top"]; pd.spacing=8; pd.margins=16;

        var preview=pd.add("button",undefined,"");
        preview.preferredSize=[270,52]; preview.currentHex=initialHex;
        preview.onDraw=function(){
            var g2=this.graphics;
            try{var rgb=hexToRGB(this.currentHex);var br=g2.newBrush(g2.BrushType.SOLID_COLOR,[rgb.r/255,rgb.g/255,rgb.b/255,1]);g2.rectPath(0,0,this.bounds.width,this.bounds.height);g2.fillPath(br);}catch(e){}
        };

        function refreshPreview(hex){preview.currentHex=hex;try{preview.notify("onDraw");}catch(e){}}

        function cpRow(parent,lbl,val,lo,hi){
            var g=parent.add("group"); g.orientation="row"; g.alignChildren=["left","center"]; g.spacing=6;
            g.add("statictext",undefined,lbl).preferredSize.width=16;
            var sl=g.add("slider",undefined,val,lo,hi); sl.preferredSize.width=168;
            var et=g.add("edittext",undefined,String(Math.round(val))); et.preferredSize.width=38;
            return{sl:sl,et:et};
        }

        var hsbPnl=pd.add("panel",undefined,"HSB"); hsbPnl.orientation="column"; hsbPnl.alignChildren=["fill","top"]; hsbPnl.margins=10; hsbPnl.spacing=4;
        var hR=cpRow(hsbPnl,"H",initHSB.h,0,360);
        var sR=cpRow(hsbPnl,"S",initHSB.s,0,100);
        var bR=cpRow(hsbPnl,"B",initHSB.b,0,100);

        var rgbPnl=pd.add("panel",undefined,"RGB"); rgbPnl.orientation="column"; rgbPnl.alignChildren=["fill","top"]; rgbPnl.margins=10; rgbPnl.spacing=4;
        var rR=cpRow(rgbPnl,"R",initRGB.r,0,255);
        var gR=cpRow(rgbPnl,"G",initRGB.g,0,255);
        var blR=cpRow(rgbPnl,"B",initRGB.b,0,255);

        var hexGrp=pd.add("group"); hexGrp.orientation="row"; hexGrp.alignChildren=["left","center"];
        hexGrp.add("statictext",undefined,"Hex #").preferredSize.width=40;
        var hexEt=hexGrp.add("edittext",undefined,initialHex.toUpperCase()); hexEt.preferredSize.width=80;

        var updating=false;
        function syncRGB(r,g,b,skipHex){
            if(updating)return; updating=true;
            r=Math.max(0,Math.min(255,Math.round(r))); g=Math.max(0,Math.min(255,Math.round(g))); b=Math.max(0,Math.min(255,Math.round(b)));
            rR.sl.value=r; rR.et.text=String(r); gR.sl.value=g; gR.et.text=String(g); blR.sl.value=b; blR.et.text=String(b);
            var hsb=rgbToHSB(r,g,b);
            hR.sl.value=hsb.h; hR.et.text=String(hsb.h); sR.sl.value=hsb.s; sR.et.text=String(hsb.s); bR.sl.value=hsb.b; bR.et.text=String(hsb.b);
            if(!skipHex) hexEt.text=rgbToHex(r,g,b);
            refreshPreview(rgbToHex(r,g,b));
            updating=false;
        }
        function syncHSB(h,s,b){if(updating)return;var rgb=hsbToRGB(h,s,b);syncRGB(rgb.r,rgb.g,rgb.b);}
        function getHSB(){return{h:Math.round(hR.sl.value),s:Math.round(sR.sl.value),b:Math.round(bR.sl.value)};}
        function getRGB(){return{r:Math.round(rR.sl.value),g:Math.round(gR.sl.value),b:Math.round(blR.sl.value)};}

        function wireHSB(row){
            row.sl.onChanging=function(){row.et.text=String(Math.round(row.sl.value));var h=getHSB();syncHSB(h.h,h.s,h.b);};
            row.et.onChange=function(){var v=parseInt(row.et.text);if(!isNaN(v)){row.sl.value=Math.max(row.sl.minvalue,Math.min(row.sl.maxvalue,v));var h=getHSB();syncHSB(h.h,h.s,h.b);}};
        }
        function wireRGB(row){
            row.sl.onChanging=function(){row.et.text=String(Math.round(row.sl.value));var c=getRGB();syncRGB(c.r,c.g,c.b);};
            row.et.onChange=function(){var v=parseInt(row.et.text);if(!isNaN(v)){row.sl.value=Math.max(0,Math.min(255,v));var c=getRGB();syncRGB(c.r,c.g,c.b);}};
        }
        wireHSB(hR); wireHSB(sR); wireHSB(bR);
        wireRGB(rR); wireRGB(gR); wireRGB(blR);
        hexEt.onChange=function(){
            var hex=hexEt.text.replace(/^#/,"");
            if(hex.length===3)hex=hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
            if(/^[0-9A-Fa-f]{6}$/.test(hex)){var rgb=hexToRGB(hex);syncRGB(rgb.r,rgb.g,rgb.b,true);}
        };

        var btnGrp=pd.add("group"); btnGrp.orientation="row"; btnGrp.alignment=["right","top"];
        var okBtn=btnGrp.add("button",undefined,"OK");
        var cancelBtn=btnGrp.add("button",undefined,"Cancel");
        var result=null;
        okBtn.onClick=function(){result=hexEt.text.toUpperCase();pd.close();};
        cancelBtn.onClick=function(){pd.close();};
        pd.center(); pd.show();
        return result;
    }

    // ============================================================
    // PATH COLLECTION
    // ============================================================
    function collectPaths(items,out){
        out=out||[];
        for(var i=0;i<items.length;i++){
            var item=items[i];
            if(item.typename==="PathItem")out.push(item);
            else if(item.typename==="CompoundPathItem")collectPaths(item.pathItems,out);
            else if(item.typename==="GroupItem")collectPaths(item.pageItems,out);
        }
        return out;
    }
    function getOverallBounds(paths){
        var mnX=1e9,mxX=-1e9,mnY=1e9,mxY=-1e9;
        for(var i=0;i<paths.length;i++){var b=paths[i].geometricBounds;if(b[0]<mnX)mnX=b[0];if(b[2]>mxX)mxX=b[2];if(b[1]>mxY)mxY=b[1];if(b[3]<mnY)mnY=b[3];}
        return[mnX,mxY,mxX,mnY];
    }
    function countAnchors(paths){var n=0;for(var i=0;i<paths.length;i++)n+=paths[i].pathPoints.length;return n;}

    // ============================================================
    // DRAWING PRIMITIVES
    // ============================================================
    function applyStroke(i,c,w,o){i.stroked=true;i.strokeColor=c;i.strokeWidth=w;i.opacity=o;}
    function applyFill(i,c,o){i.filled=true;i.fillColor=c;i.stroked=false;i.opacity=o;}
    function drawLine(L,x1,y1,x2,y2,c,w,o){var p=L.pathItems.add();p.setEntirePath([[x1,y1],[x2,y2]]);p.filled=false;p.fillColor=noColor();applyStroke(p,c,w,o);return p;}
    function drawFilledCircle(L,cx,cy,r,c,o){var e=L.pathItems.ellipse(cy+r,cx-r,r*2,r*2);applyFill(e,c,o);return e;}
    function drawCircleOutline(L,cx,cy,r,c,sw,o){var e=L.pathItems.ellipse(cy+r,cx-r,r*2,r*2);e.filled=false;e.fillColor=noColor();applyStroke(e,c,sw,o);return e;}
    function drawFilledSquare(L,cx,cy,sz,c,o){var h=sz/2;var r=L.pathItems.rectangle(cy+h,cx-h,sz,sz);applyFill(r,c,o);return r;}
    function drawSquareOutline(L,cx,cy,sz,c,sw,o){var h=sz/2;var r=L.pathItems.rectangle(cy+h,cx-h,sz,sz);r.filled=false;r.fillColor=noColor();applyStroke(r,c,sw,o);return r;}
    function mkDiamond(L,cx,cy,sz){var h=sz/2;var p=L.pathItems.add();p.setEntirePath([[cx,cy+h],[cx+h,cy],[cx,cy-h],[cx-h,cy]]);p.closed=true;return p;}
    function drawFilledDiamond(L,cx,cy,sz,c,o){var p=mkDiamond(L,cx,cy,sz);applyFill(p,c,o);return p;}
    function drawDiamondOutline(L,cx,cy,sz,c,sw,o){var p=mkDiamond(L,cx,cy,sz);p.filled=false;p.fillColor=noColor();applyStroke(p,c,sw,o);return p;}
    function drawCross(L,cx,cy,sz,c,sw,o){var h=sz/2;drawLine(L,cx-h,cy,cx+h,cy,c,sw,o);drawLine(L,cx,cy-h,cx,cy+h,c,sw,o);}
    function drawXMark(L,cx,cy,sz,c,sw,o){var h=sz/2;drawLine(L,cx-h,cy-h,cx+h,cy+h,c,sw,o);drawLine(L,cx+h,cy-h,cx-h,cy+h,c,sw,o);}
    function drawArrowOutline(L,cx,cy,sz,c,sw,o){var h=sz/2;var p=L.pathItems.add();p.setEntirePath([[cx+h,cy+h],[cx-h,cy],[cx+h,cy-h]]);p.closed=false;p.filled=false;p.fillColor=noColor();applyStroke(p,c,sw,o);}
    function drawArrowFilled(L,cx,cy,sz,c,o){var h=sz/2;var p=L.pathItems.add();p.setEntirePath([[cx+h,cy+h],[cx-h,cy],[cx+h,cy-h]]);p.closed=true;applyFill(p,c,o);}
    function drawDash(L,cx,cy,sz,c,sw,o){drawLine(L,cx-sz/2,cy,cx+sz/2,cy,c,sw,o);}

    // ============================================================
    // ANCHOR MARK  — 5 base shapes + Filled/Outline/Both style
    // ============================================================
    function drawAnchorMark(L,cx,cy,s){
        var idx=s.shapeIdx,st=s.style,sz=s.size,col=s.color,op=s.opacity,sw=s.sw;
        if(idx===0){ // Circle
            if(st==="Filled")       drawFilledCircle(L,cx,cy,sz/2,col,op);
            else if(st==="Outline") drawCircleOutline(L,cx,cy,sz/2,col,sw,op);
            else{drawFilledCircle(L,cx,cy,sz/2,col,op);drawCircleOutline(L,cx,cy,sz/2+sw,col,sw,op);}
        }else if(idx===1){ // Square
            if(st==="Filled")       drawFilledSquare(L,cx,cy,sz,col,op);
            else if(st==="Outline") drawSquareOutline(L,cx,cy,sz,col,sw,op);
            else{drawFilledSquare(L,cx,cy,sz,col,op);drawSquareOutline(L,cx,cy,sz+sw*2,col,sw,op);}
        }else if(idx===2){ // Diamond
            if(st==="Filled")       drawFilledDiamond(L,cx,cy,sz,col,op);
            else if(st==="Outline") drawDiamondOutline(L,cx,cy,sz,col,sw,op);
            else{drawFilledDiamond(L,cx,cy,sz,col,op);drawDiamondOutline(L,cx,cy,sz+sw*2,col,sw,op);}
        }else if(idx===3){ // Plus/Cross
            drawCross(L,cx,cy,sz,col,sw,op);
        }else if(idx===4){ // X
            drawXMark(L,cx,cy,sz,col,sw,op);
        }
    }

    // ============================================================
    // HANDLE MARK  — same 5 base shapes + Filled/Outline/Both
    // ============================================================
    function drawHandleMark(L,cx,cy,s){
        var idx=s.shapeIdx,st=s.style||"Outline",sz=s.size,col=s.color,op=s.opacity,sw=s.sw;
        if(idx===0){ // Target/Bullseye
            if(st==="Filled")       drawFilledCircle(L,cx,cy,sz/2,col,op);
            else if(st==="Outline"){drawCircleOutline(L,cx,cy,sz/2,col,sw,op);drawFilledCircle(L,cx,cy,sz*0.15,col,op);}
            else{drawFilledCircle(L,cx,cy,sz/2,col,op);drawCircleOutline(L,cx,cy,sz/2+sw,col,sw,op);}
        }else if(idx===1){ // Square
            if(st==="Filled")       drawFilledSquare(L,cx,cy,sz,col,op);
            else if(st==="Outline") drawSquareOutline(L,cx,cy,sz,col,sw,op);
            else{drawFilledSquare(L,cx,cy,sz,col,op);drawSquareOutline(L,cx,cy,sz+sw*2,col,sw,op);}
        }else if(idx===2){ // Diamond
            if(st==="Filled")       drawFilledDiamond(L,cx,cy,sz,col,op);
            else if(st==="Outline") drawDiamondOutline(L,cx,cy,sz,col,sw,op);
            else{drawFilledDiamond(L,cx,cy,sz,col,op);drawDiamondOutline(L,cx,cy,sz+sw*2,col,sw,op);}
        }else if(idx===3){ // Arrow
            if(st==="Filled")       drawArrowFilled(L,cx,cy,sz,col,op);
            else if(st==="Outline") drawArrowOutline(L,cx,cy,sz,col,sw,op);
            else{drawArrowFilled(L,cx,cy,sz,col,op);drawArrowOutline(L,cx,cy,sz,col,sw,op);}
        }else if(idx===4){ // Dash
            drawDash(L,cx,cy,sz,col,sw,op);
        }
    }

    // ============================================================
    // LAYER MANAGEMENT
    // ============================================================
    var LAYER_NAME="Path Anatomy";
    function clearLayer(doc){try{doc.layers.getByName(LAYER_NAME).remove();}catch(e){}}
    function createLayer(doc){clearLayer(doc);var l=doc.layers.add();l.name=LAYER_NAME;l.zOrder(ZOrderMethod.BRINGTOFRONT);return l;}

    // ============================================================
    // GENERATE
    // ============================================================
    function generate(doc,sourcePaths,cfg){
        var paths=collectPaths(sourcePaths,[]);
        if(paths.length===0){alert("No paths found.");return false;}
        try{doc.selection=[];}catch(e){}

        var layer=createLayer(doc);
        var bounds=getOverallBounds(paths);
        var pad=Math.max(cfg.gridSpacing*2,40);
        var bgL=bounds[0]-pad,bgT=bounds[1]+pad,bgR=bounds[2]+pad,bgB=bounds[3]-pad;
        var bgW=bgR-bgL,bgH=bgT-bgB;

        if(cfg.showBg){var bg=layer.pathItems.rectangle(bgT,bgL,bgW,bgH);bg.filled=true;bg.fillColor=mkColor(cfg.bgColor);bg.stroked=false;bg.opacity=cfg.bgOpacity;}

        if(cfg.showGrid&&cfg.gridSpacing>0){
            var gCol=mkColor(cfg.gridColor),sp=cfg.gridSpacing;
            var stX=Math.ceil(bgL/sp)*sp,stY=Math.ceil(bgB/sp)*sp;
            for(var gx=stX;gx<=bgR;gx+=sp){
                var vMaj=cfg.majorEvery5&&(Math.round((gx-stX)/sp)%5===0);
                var vl=layer.pathItems.add();vl.setEntirePath([[gx,bgT],[gx,bgB]]);vl.filled=false;vl.fillColor=noColor();vl.stroked=true;vl.strokeColor=gCol;vl.strokeWidth=vMaj?0.75:0.25;vl.opacity=vMaj?cfg.gridOpacity:cfg.gridOpacity*0.55;
            }
            for(var gy=stY;gy<=bgT;gy+=sp){
                var hMaj=cfg.majorEvery5&&(Math.round((gy-stY)/sp)%5===0);
                var hl=layer.pathItems.add();hl.setEntirePath([[bgL,gy],[bgR,gy]]);hl.filled=false;hl.fillColor=noColor();hl.stroked=true;hl.strokeColor=gCol;hl.strokeWidth=hMaj?0.75:0.25;hl.opacity=hMaj?cfg.gridOpacity:cfg.gridOpacity*0.55;
            }
        }

        for(var pi=0;pi<paths.length;pi++){
            var src=paths[pi];
            if(cfg.showFill){var fp=src.duplicate(layer,ElementPlacement.PLACEATBEGINNING);fp.filled=true;fp.fillColor=mkColor(cfg.fillColor);fp.stroked=false;fp.opacity=cfg.fillOpacity;}
            if(cfg.showOutline){var op2=src.duplicate(layer,ElementPlacement.PLACEATBEGINNING);op2.filled=false;op2.fillColor=noColor();op2.stroked=true;op2.strokeColor=mkColor(cfg.outlineColor);op2.strokeWidth=cfg.outlineWeight;op2.opacity=cfg.outlineOpacity;}
        }

        var aCol=mkColor(cfg.anchorColor),hCol=mkColor(cfg.handleColor),asw=Math.max(0.5,cfg.anchorSize*0.15);
        var ancS={shapeIdx:cfg.anchorShapeIdx,style:cfg.anchorStyle,size:cfg.anchorSize,color:aCol,opacity:cfg.anchorOpacity,sw:asw};
        var hndS={shapeIdx:cfg.handleShapeIdx,style:cfg.handleStyle,size:cfg.epSize,color:hCol,opacity:cfg.handleOpacity,sw:cfg.epStroke};

        for(var pi2=0;pi2<paths.length;pi2++){
            var pts=paths[pi2].pathPoints;
            for(var k=0;k<pts.length;k++){
                var pt=pts[k];
                var ax=pt.anchor[0],ay=pt.anchor[1],lx=pt.leftDirection[0],ly=pt.leftDirection[1],rx=pt.rightDirection[0],ry=pt.rightDirection[1];
                var hasL=(Math.abs(lx-ax)>0.5||Math.abs(ly-ay)>0.5),hasR=(Math.abs(rx-ax)>0.5||Math.abs(ry-ay)>0.5);
                var drawH=cfg.showHandles&&(cfg.handleMode==="All Handles"||(cfg.handleMode==="Curved Only"&&(hasL||hasR)));
                if(drawH){
                    if(hasL){drawLine(layer,ax,ay,lx,ly,hCol,cfg.lineTk,cfg.handleOpacity);drawHandleMark(layer,lx,ly,hndS);}
                    if(hasR){drawLine(layer,ax,ay,rx,ry,hCol,cfg.lineTk,cfg.handleOpacity);drawHandleMark(layer,rx,ry,hndS);}
                }
                if(cfg.showAnchors)drawAnchorMark(layer,ax,ay,ancS);
            }
        }
        try{app.redraw();}catch(e){}
        return true;
    }

    // ============================================================
    // STATE
    // ============================================================
    var state={
        sourcePaths:[],sourceCount:0,sourceAnchors:0,
        bgColor:"0B0F14",bgOpacity:100,showBg:true,
        fillColor:"2A3442",fillOpacity:35,showFill:true,
        outlineColor:"4FD1C5",outlineOpacity:100,showOutline:true,
        anchorColor:"4FD1C5",anchorOpacity:100,
        handleColor:"4FD1C5",handleOpacity:100,
        gridColor:"1A2230",gridOpacity:50,showGrid:true,
        anchorShapeIdx:1,anchorStyle:"Filled",anchorSize:6,showAnchors:true,
        handleShapeIdx:0,handleStyle:"Outline",epSize:5,lineTk:1,epStroke:1,
        handleMode:"All Handles",showHandles:true,
        gridSpacing:24,majorEvery5:true,outlineWeight:1
    };

    function buildCfg(){
        return{bgColor:state.bgColor,bgOpacity:state.bgOpacity,showBg:state.showBg,fillColor:state.fillColor,fillOpacity:state.fillOpacity,showFill:state.showFill,outlineColor:state.outlineColor,outlineOpacity:state.outlineOpacity,showOutline:state.showOutline,anchorColor:state.anchorColor,anchorOpacity:state.anchorOpacity,handleColor:state.handleColor,handleOpacity:state.handleOpacity,gridColor:state.gridColor,gridOpacity:state.gridOpacity,showGrid:state.showGrid,anchorShapeIdx:state.anchorShapeIdx,anchorStyle:state.anchorStyle,anchorSize:state.anchorSize,showAnchors:state.showAnchors,handleShapeIdx:state.handleShapeIdx,handleStyle:state.handleStyle,epSize:state.epSize,lineTk:state.lineTk,epStroke:state.epStroke,handleMode:state.handleMode,showHandles:state.showHandles,gridSpacing:state.gridSpacing,majorEvery5:state.majorEvery5,outlineWeight:state.outlineWeight};
    }

    // ============================================================
    // DIALOG  ("dialog" = stable modal — select objects BEFORE opening)
    // ============================================================
    function showDialog(){
        var doc;
        try{doc=app.activeDocument;}catch(e){alert("Open a document first.");return;}

        var userPresets=loadUserPresets(), allPresets={}, builtinSet={};
        for(var bp in BUILTIN_PRESETS){allPresets[bp]=BUILTIN_PRESETS[bp];builtinSet[bp]=true;}
        for(var up in userPresets)allPresets[up]=userPresets[up];

        // Auto-capture selection if something is already selected
        try{
            var sel=doc.selection;
            if(sel&&sel.length>0){
                state.sourcePaths=[];
                for(var si=0;si<sel.length;si++)state.sourcePaths.push(sel[si]);
                var autoP=collectPaths(state.sourcePaths,[]);
                state.sourceCount=autoP.length; state.sourceAnchors=countAnchors(autoP);
            }
        }catch(e){}

        var dlg=new Window("dialog","Path Anatomy");
        dlg.orientation="column"; dlg.alignChildren=["left","top"]; dlg.spacing=6; dlg.margins=14;

        // ---- Header ----
        var hdrRow=dlg.add("group"); hdrRow.orientation="row"; hdrRow.alignment=["fill","top"]; hdrRow.alignChildren=["left","center"];
        var tGrp=hdrRow.add("group"); tGrp.orientation="column"; tGrp.alignChildren=["left","top"];
        tGrp.add("statictext",undefined,"Path Anatomy");
        var srcLabel=state.sourceCount>0?"Stored: "+state.sourceCount+" path(s) / "+state.sourceAnchors+" anchors":"Select objects, then click Use Current Selection";
        var srcInfo=tGrp.add("statictext",undefined,srcLabel); srcInfo.preferredSize.width=240;
        var useSelBtn=hdrRow.add("button",undefined,"Use Current Selection"); useSelBtn.alignment=["right","center"];

        // ---- Body: two columns ----
        var body=dlg.add("group"); body.orientation="row"; body.alignChildren=["left","top"]; body.spacing=10;
        var leftCol=body.add("group"); leftCol.orientation="column"; leftCol.alignChildren=["fill","top"]; leftCol.spacing=6;
        var rightCol=body.add("group"); rightCol.orientation="column"; rightCol.alignChildren=["fill","top"]; rightCol.spacing=6;

        // ---- Helpers ----
        function mkSlider(parent,label,initVal,lo,hi,dispFn){
            var g=parent.add("group"); g.orientation="row"; g.alignChildren=["left","center"]; g.spacing=6;
            g.add("statictext",undefined,label).preferredSize.width=114;
            var sl=g.add("slider",undefined,Math.min(Math.max(initVal,lo),hi),lo,hi); sl.preferredSize.width=94;
            var et=g.add("edittext",undefined,dispFn(initVal)); et.preferredSize.width=52;
            sl.onChanging=function(){et.text=dispFn(sl.value);};
            et.onChange=function(){var v=parseFloat(et.text);if(!isNaN(v)&&v>=0)sl.value=Math.max(lo,Math.min(hi,v));else et.text=dispFn(sl.value);};
            return{slider:sl,display:et,getValue:function(){var v=parseFloat(et.text);return(!isNaN(v)&&v>=0)?v:sl.value;},setDisplay:function(v){sl.value=Math.max(lo,Math.min(hi,v));et.text=dispFn(v);}};
        }
        function mkRbGroup(parent,labels,initIdx){
            var grp=parent.add("group"); grp.orientation="row"; grp.spacing=4;
            var rbs=[];
            for(var i=0;i<labels.length;i++)rbs.push(grp.add("radiobutton",undefined,labels[i]));
            rbs[Math.min(initIdx,rbs.length-1)].value=true;
            return rbs;
        }
        function getRbIdx(rbs){for(var i=0;i<rbs.length;i++)if(rbs[i].value)return i;return 0;}
        function mkSwatch(parent,hex){
            var sw=parent.add("button",undefined,""); sw.preferredSize=[34,20]; sw.colorHex=hex;
            sw.onDraw=function(){var g2=this.graphics;try{var rgb=hexToRGB(this.colorHex);var br=g2.newBrush(g2.BrushType.SOLID_COLOR,[rgb.r/255,rgb.g/255,rgb.b/255,1]);g2.rectPath(0,0,this.bounds.width,this.bounds.height);g2.fillPath(br);}catch(e){}};
            return sw;
        }

        // ---- SECTION 1: Preset ----
        var presetPnl=leftCol.add("panel",undefined,"1. Preset");
        presetPnl.orientation="column"; presetPnl.alignChildren=["left","top"]; presetPnl.margins=10; presetPnl.spacing=6;

        var pR1=presetPnl.add("group"); pR1.orientation="row"; pR1.alignChildren=["left","center"]; pR1.spacing=6;
        var pNames=[]; for(var pn in allPresets)pNames.push(pn);
        var presetDrop=pR1.add("dropdownlist",undefined,pNames); presetDrop.selection=0; presetDrop.preferredSize.width=160;
        var applyBtn=pR1.add("button",undefined,"Apply");

        var pR2=presetPnl.add("group"); pR2.orientation="row"; pR2.alignChildren=["left","center"]; pR2.spacing=6;
        var savePresetBtn=pR2.add("button",undefined,"Save as Preset");
        var delPresetBtn =pR2.add("button",undefined,"Delete");

        // ---- SECTION 2: Colors ----
        var colorPnl=leftCol.add("panel",undefined,"2. Colors");
        colorPnl.orientation="column"; colorPnl.alignChildren=["left","top"]; colorPnl.margins=10; colorPnl.spacing=4;

        function colorRow(parent,label,hex,op,chk){
            var g=parent.add("group"); g.orientation="row"; g.alignChildren=["left","center"]; g.spacing=6;
            g.add("statictext",undefined,label).preferredSize.width=54;
            var sw=mkSwatch(g,hex);
            var sl=g.add("slider",undefined,op,0,100); sl.preferredSize.width=78;
            var opLbl=g.add("statictext",undefined,Math.round(op)+"%"); opLbl.preferredSize.width=30;
            var cb=g.add("checkbox",undefined,""); cb.value=chk;
            sl.onChanging=function(){opLbl.text=Math.round(sl.value)+"%";};
            return{swatch:sw,sl:sl,opLbl:opLbl,cb:cb};
        }

        var cBg =colorRow(colorPnl,"Background",state.bgColor,     state.bgOpacity,    state.showBg);
        var cFil=colorRow(colorPnl,"Fill",       state.fillColor,   state.fillOpacity,  state.showFill);
        var cOut=colorRow(colorPnl,"Outline",    state.outlineColor,state.outlineOpacity,state.showOutline);
        var cAnc=colorRow(colorPnl,"Anchor",     state.anchorColor, state.anchorOpacity, true);
        var cHnd=colorRow(colorPnl,"Handle",     state.handleColor, state.handleOpacity, true);
        var cGrd=colorRow(colorPnl,"Grid",       state.gridColor,   state.gridOpacity,   state.showGrid);

        // ---- SECTION 5: Grid & Outline ----
        var gridPnl=leftCol.add("panel",undefined,"5. Grid & Outline");
        gridPnl.orientation="column"; gridPnl.alignChildren=["left","top"]; gridPnl.margins=10; gridPnl.spacing=6;
        var gsRow=mkSlider(gridPnl,"Grid Spacing",state.gridSpacing,4,500,function(v){return Math.round(v)+" pt";});
        var majGrp=gridPnl.add("group"); var majCb=majGrp.add("checkbox",undefined,"Major every 5th"); majCb.value=state.majorEvery5;
        var owRow=mkSlider(gridPnl,"Outline Weight",state.outlineWeight,0.25,20,function(v){return v.toFixed(2)+" pt";});

        // ---- SECTION 3: Anchor Points ----
        var ancPnl=rightCol.add("panel",undefined,"3. Anchor Points");
        ancPnl.orientation="column"; ancPnl.alignChildren=["left","top"]; ancPnl.margins=10; ancPnl.spacing=6;

        var ancShR=ancPnl.add("group"); ancShR.orientation="row"; ancShR.alignChildren=["left","center"];
        ancShR.add("statictext",undefined,"Shape:").preferredSize.width=42;
        var ancShapeDrop=ancShR.add("dropdownlist",undefined,ANC_SHAPE_LABELS);
        ancShapeDrop.selection=Math.min(state.anchorShapeIdx,ANC_SHAPE_LABELS.length-1); ancShapeDrop.preferredSize.width=158;

        var ancStR=ancPnl.add("group"); ancStR.orientation="row"; ancStR.alignChildren=["left","center"];
        ancStR.add("statictext",undefined,"Style:").preferredSize.width=42;
        var initASI=0; for(var _as=0;_as<ANC_STYLE_LABELS.length;_as++){if(ANC_STYLE_LABELS[_as]===state.anchorStyle){initASI=_as;break;}}
        var ancStyleRbs=mkRbGroup(ancStR,ANC_STYLE_LABELS,initASI);

        var ancSzRow=mkSlider(ancPnl,"Anchor Size",state.anchorSize,1,200,function(v){return Math.round(v)+" pt";});
        var showAncGrp=ancPnl.add("group"); var showAncCb=showAncGrp.add("checkbox",undefined,"Show Anchor Points"); showAncCb.value=state.showAnchors;

        // ---- SECTION 4: Handles ----
        var hndPnl=rightCol.add("panel",undefined,"4. Handles");
        hndPnl.orientation="column"; hndPnl.alignChildren=["left","top"]; hndPnl.margins=10; hndPnl.spacing=6;

        var hndShR=hndPnl.add("group"); hndShR.orientation="row"; hndShR.alignChildren=["left","center"];
        hndShR.add("statictext",undefined,"Shape:").preferredSize.width=42;
        var hndShapeDrop=hndShR.add("dropdownlist",undefined,HND_SHAPE_LABELS);
        hndShapeDrop.selection=Math.min(state.handleShapeIdx,HND_SHAPE_LABELS.length-1); hndShapeDrop.preferredSize.width=158;

        var hndStR=hndPnl.add("group"); hndStR.orientation="row"; hndStR.alignChildren=["left","center"];
        hndStR.add("statictext",undefined,"Style:").preferredSize.width=42;
        var initHSI=0; for(var _hs=0;_hs<HND_STYLE_LABELS.length;_hs++){if(HND_STYLE_LABELS[_hs]===state.handleStyle){initHSI=_hs;break;}}
        var hndStyleRbs=mkRbGroup(hndStR,HND_STYLE_LABELS,initHSI);

        var epSzRow=mkSlider(hndPnl,"Endpoint Size", state.epSize,   1,200,function(v){return Math.round(v)+" pt";});
        var ltRow  =mkSlider(hndPnl,"Line Thickness", state.lineTk,  0.1,20, function(v){return v.toFixed(2)+" pt";});
        var esRow  =mkSlider(hndPnl,"Endpoint Stroke",state.epStroke,0.1,20, function(v){return v.toFixed(2)+" pt";});

        var hndMoR=hndPnl.add("group"); hndMoR.orientation="row"; hndMoR.alignChildren=["left","center"];
        hndMoR.add("statictext",undefined,"Mode:").preferredSize.width=42;
        var initMI=(state.handleMode==="Curved Only")?1:0;
        var hndModeRbs=mkRbGroup(hndMoR,HND_MODE_LABELS,initMI);

        var showHndGrp=hndPnl.add("group"); var showHndCb=showHndGrp.add("checkbox",undefined,"Show Handles"); showHndCb.value=state.showHandles;

        // ---- SECTION 6: Actions ----
        var actPnl=dlg.add("panel",undefined,"6. Preview / Actions");
        actPnl.orientation="row"; actPnl.alignChildren=["left","center"]; actPnl.alignment=["fill","top"]; actPnl.margins=10; actPnl.spacing=6;
        var liveChk     =actPnl.add("checkbox",undefined,"Live Preview");
        var updatePrvBtn=actPnl.add("button",undefined,"Update Preview");
        var generateBtn =actPnl.add("button",undefined,"Generate");
        var regenBtn    =actPnl.add("button",undefined,"Regenerate");
        var clearBtn    =actPnl.add("button",undefined,"Clear");
        var closeBtn    =actPnl.add("button",undefined,"Close");

        // ---- READ UI ----
        function readUI(){
            state.bgColor=cBg.swatch.colorHex;state.bgOpacity=Math.round(cBg.sl.value);state.showBg=cBg.cb.value;
            state.fillColor=cFil.swatch.colorHex;state.fillOpacity=Math.round(cFil.sl.value);state.showFill=cFil.cb.value;
            state.outlineColor=cOut.swatch.colorHex;state.outlineOpacity=Math.round(cOut.sl.value);state.showOutline=cOut.cb.value;
            state.anchorColor=cAnc.swatch.colorHex;state.anchorOpacity=Math.round(cAnc.sl.value);
            state.handleColor=cHnd.swatch.colorHex;state.handleOpacity=Math.round(cHnd.sl.value);
            state.gridColor=cGrd.swatch.colorHex;state.gridOpacity=Math.round(cGrd.sl.value);state.showGrid=cGrd.cb.value;
            state.anchorShapeIdx=ancShapeDrop.selection?ancShapeDrop.selection.index:1;
            state.anchorStyle=ANC_STYLE_LABELS[getRbIdx(ancStyleRbs)];
            state.anchorSize=ancSzRow.getValue();state.showAnchors=showAncCb.value;
            state.handleShapeIdx=hndShapeDrop.selection?hndShapeDrop.selection.index:0;
            state.handleStyle=HND_STYLE_LABELS[getRbIdx(hndStyleRbs)];
            state.epSize=epSzRow.getValue();state.lineTk=ltRow.getValue();state.epStroke=esRow.getValue();
            state.handleMode=HND_MODE_LABELS[getRbIdx(hndModeRbs)];state.showHandles=showHndCb.value;
            state.gridSpacing=gsRow.getValue();state.majorEvery5=majCb.value;state.outlineWeight=owRow.getValue();
        }

        function setSwatch(cr,hex){cr.swatch.colorHex=hex;try{cr.swatch.notify("onDraw");}catch(e){}}

        // ---- APPLY PRESET ----
        function applyPreset(name){
            var pr=allPresets[name]; if(!pr) return;
            setSwatch(cBg,pr.bgColor);cBg.sl.value=pr.bgOpacity;cBg.opLbl.text=pr.bgOpacity+"%";cBg.cb.value=pr.showBg;
            setSwatch(cFil,pr.fillColor);cFil.sl.value=pr.fillOpacity;cFil.opLbl.text=pr.fillOpacity+"%";cFil.cb.value=pr.showFill;
            setSwatch(cOut,pr.outlineColor);cOut.sl.value=pr.outlineOpacity;cOut.opLbl.text=pr.outlineOpacity+"%";cOut.cb.value=pr.showOutline;
            setSwatch(cAnc,pr.anchorColor);cAnc.sl.value=pr.anchorOpacity;cAnc.opLbl.text=pr.anchorOpacity+"%";
            setSwatch(cHnd,pr.handleColor);cHnd.sl.value=pr.handleOpacity;cHnd.opLbl.text=pr.handleOpacity+"%";
            setSwatch(cGrd,pr.gridColor);cGrd.sl.value=pr.gridOpacity;cGrd.opLbl.text=pr.gridOpacity+"%";cGrd.cb.value=pr.showGrid;
            ancShapeDrop.selection=Math.min(pr.anchorShapeIdx||0,ANC_SHAPE_LABELS.length-1);
            for(var i=0;i<ANC_STYLE_LABELS.length;i++)ancStyleRbs[i].value=(ANC_STYLE_LABELS[i]===pr.anchorStyle);
            ancSzRow.setDisplay(pr.anchorSize);showAncCb.value=pr.showAnchors;
            hndShapeDrop.selection=Math.min(pr.handleShapeIdx||0,HND_SHAPE_LABELS.length-1);
            for(var j=0;j<HND_STYLE_LABELS.length;j++)hndStyleRbs[j].value=(HND_STYLE_LABELS[j]===pr.handleStyle);
            epSzRow.setDisplay(pr.epSize);ltRow.setDisplay(pr.lineTk);esRow.setDisplay(pr.epStroke);
            for(var m=0;m<HND_MODE_LABELS.length;m++)hndModeRbs[m].value=(HND_MODE_LABELS[m]===pr.handleMode);
            showHndCb.value=pr.showHandles;gsRow.setDisplay(pr.gridSpacing);majCb.value=pr.majorEvery5;owRow.setDisplay(pr.outlineWeight);
        }

        function rebuildDrop(){
            var curSel=presetDrop.selection?presetDrop.selection.text:null;
            while(presetDrop.items.length>0)presetDrop.remove(0);
            for(var n in allPresets)presetDrop.add("item",n);
            if(curSel){for(var ii=0;ii<presetDrop.items.length;ii++){if(presetDrop.items[ii].text===curSel){presetDrop.selection=ii;break;}}}
            if(!presetDrop.selection&&presetDrop.items.length>0)presetDrop.selection=0;
        }

        // ---- GENERATE ----
        var isBusy=false;
        function doGenerate(){
            if(isBusy)return;
            if(state.sourcePaths.length===0){alert("Select path objects first, then click 'Use Current Selection'.");return;}
            isBusy=true; readUI();
            try{generate(doc,state.sourcePaths,buildCfg());}
            catch(e){alert("Error: "+e.message+(e.line?"\nLine: "+e.line:""));}
            isBusy=false;
        }
        function liveUpdate(){if(liveChk.value)doGenerate();}

        // ---- WIRE EVENTS ----
        useSelBtn.onClick=function(){
            try{
                var sel=doc.selection;
                if(!sel||sel.length===0){alert("Select path objects on the canvas first.");return;}
                state.sourcePaths=[];
                for(var si=0;si<sel.length;si++)state.sourcePaths.push(sel[si]);
                var allP=collectPaths(state.sourcePaths,[]);
                state.sourceCount=allP.length;state.sourceAnchors=countAnchors(allP);
                srcInfo.text="Stored: "+state.sourceCount+" path(s) / "+state.sourceAnchors+" anchors";
            }catch(e){alert("Error: "+e.message);}
        };

        presetDrop.onChange=function(){if(presetDrop.selection)applyPreset(presetDrop.selection.text);};
        applyBtn.onClick=function(){if(presetDrop.selection)applyPreset(presetDrop.selection.text);doGenerate();};

        savePresetBtn.onClick=function(){
            var nd=new Window("dialog","Save Preset");nd.orientation="column";nd.spacing=8;nd.margins=16;
            nd.add("statictext",undefined,"Enter a name for this preset:");
            var nameIn=nd.add("edittext",undefined,"My Preset");nameIn.preferredSize.width=200;
            var bg2=nd.add("group");bg2.orientation="row";
            bg2.add("button",undefined,"Save").onClick=function(){nd.close(1);};
            bg2.add("button",undefined,"Cancel").onClick=function(){nd.close(0);};
            nd.center();
            if(nd.show()===1){
                var name=nameIn.text;if(!name)return;
                readUI();userPresets[name]=buildCfg();allPresets[name]=userPresets[name];
                saveUserPresets(userPresets);rebuildDrop();
                for(var ni=0;ni<presetDrop.items.length;ni++){if(presetDrop.items[ni].text===name){presetDrop.selection=ni;break;}}
            }
        };

        delPresetBtn.onClick=function(){
            if(!presetDrop.selection)return;
            var name=presetDrop.selection.text;
            if(builtinSet[name]){alert('"'+name+'" is a built-in preset and cannot be deleted.');return;}
            delete userPresets[name];delete allPresets[name];
            saveUserPresets(userPresets);rebuildDrop();
        };

        var cRows=[cBg,cFil,cOut,cAnc,cHnd,cGrd];
        for(var cri=0;cri<cRows.length;cri++){
            (function(cr){cr.swatch.onClick=function(){var nh=showColorPicker(cr.swatch.colorHex);if(nh){setSwatch(cr,nh);liveUpdate();};};;})(cRows[cri]);
        }

        var liveSliders=[cBg.sl,cFil.sl,cOut.sl,cAnc.sl,cHnd.sl,cGrd.sl,ancSzRow.slider,epSzRow.slider,ltRow.slider,esRow.slider,gsRow.slider,owRow.slider];
        for(var sli=0;sli<liveSliders.length;sli++){(function(sl){sl.onChange=function(){liveUpdate();};})(liveSliders[sli]);}

        var liveCbs=[cBg.cb,cFil.cb,cOut.cb,cGrd.cb,showAncCb,showHndCb,majCb];
        for(var cbi=0;cbi<liveCbs.length;cbi++){(function(cb){cb.onClick=function(){liveUpdate();};})(liveCbs[cbi]);}

        ancShapeDrop.onChange=function(){liveUpdate();};hndShapeDrop.onChange=function(){liveUpdate();};

        var allRbs=ancStyleRbs.concat(hndStyleRbs).concat(hndModeRbs);
        for(var rbi=0;rbi<allRbs.length;rbi++){(function(rb){rb.onClick=function(){liveUpdate();};})(allRbs[rbi]);}

        generateBtn.onClick=doGenerate; regenBtn.onClick=doGenerate; updatePrvBtn.onClick=doGenerate;
        clearBtn.onClick=function(){try{clearLayer(doc);app.redraw();}catch(e){alert("Clear error: "+e.message);}};
        closeBtn.onClick=function(){dlg.close();};

        applyPreset(BUILTIN_NAMES[0]);
        dlg.center(); dlg.show();
    }

    // ============================================================
    // ENTRY POINT
    // ============================================================
    try{ showDialog(); }
    catch(e){ alert("Path Anatomy error: "+e.message+(e.line?"\nLine: "+e.line:"")); }

})();
