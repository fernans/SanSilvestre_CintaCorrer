// Needs jQuery
// USE : FCanvas.init(targetWidth, targetHeight);

/* INCLUDE WITH jQuery
$.getScript('js/fcanvas.js', function() {
        FCanvas.init(1920, 1080);
});
//*/


var FCanvas = FCanvas || {};
FCanvas._targetWidth=1024;
FCanvas._targetHeight=768;
FCanvas._wWidth=0;
FCanvas._wHeight=0;
FCanvas._wrapper=undefined;
FCanvas.resize=function(evt) { 
        if (FCanvas._wrapper==undefined) return;
        if (($(window).width()==FCanvas._wWidth) && ($(window).height()==FCanvas._wHeight)) return;
        FCanvas._wWidth=$(window).width();
        FCanvas._wHeight=$(window).height();
        FCanvas._wrapper.width(FCanvas._targetWidth);
        FCanvas._wrapper.height(FCanvas._targetHeight);
        var scalex=$(window).width()/FCanvas._targetWidth;
        var scaley=$(window).height()/FCanvas._targetHeight;
        var scale=Math.min(scalex,scaley);
        FCanvas._wrapper.css({'-webkit-transform': 'scale(' + scale + ')'});
        FCanvas._wrapper.offset({
            left: ($(window).width()-FCanvas._targetWidth*scale)/2,
            top: ($(window).height()-FCanvas._targetHeight*scale)/2
        });
    };
FCanvas.init=function(targetWidth,targetHeight,continuos) {
    FCanvas._wrapper = $("body").wrapInner("<div/>");//.css({"background":"green"});
    if (targetWidth!=undefined) FCanvas._targetWidth=targetWidth;
    if (targetHeight!=undefined) FCanvas._targetHeight=targetHeight;
    if (continuos==undefined || continuos==true) $(window).resize(FCanvas.resize);
    FCanvas.resize();
};
