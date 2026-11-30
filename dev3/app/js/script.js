// Mixing jQuery and Node.js code in the same file? Yes please!
var dataPath=process.execPath;
dataPath=dataPath.substr(0,dataPath.lastIndexOf("\\"));
dataPath=dataPath.substr(0,dataPath.lastIndexOf("\\")+1)+"data\\";
console.log(dataPath);

var gui = require("nw.gui");
var win = gui.Window.get();
var fs=require("fs");

var config = require(dataPath+"config");
// show devtools to debug
if (config.debug==true) {
    win.showDevTools();
}


$(function() { 
    $.getScript('js/fcanvas.js', function() {
        FCanvas.init(1600, 900, false);    // 1920x1080 //pc:cub 1600x900
    });
    
    //$.getScript('js/base64binary.js');
    
    init();
    
    $(".pagina").hide();
    goto("bienvenido");
    //timeoutid=setTimeout(function(){goto("take")},1000);
    
    // init arduino/serial
    init_arduino();
    
    // contador
    contador_leer();
    
});

// ---------------------------------------------

function init() {
    // asignar todos los EventListeners (solo una vez)
    $(document).keydown(function( event ) {
        if ( event.which == 27 ) {
            win.close();
            //gui.App.quit();
        }
    });
    // rseet
    $("#reset").click(function(){goto("bienvenido");});
    // bienvenido
    $(".pagina#bienvenido #continuar").click(function(){goto("mail");});
    // mail
    $(".pagina#mail .tecla").click(mail_pulsarTecla);
    $(".pagina#mail #continuar").click(mail_continuar);
    // video
    $(".pagina#video video").get(0).src=dataPath+"video1.mp4";
    $(".pagina#video video").get(0).addEventListener("ended",video_end);
    $(".pagina#video video").get(0).addEventListener("timeupdate",video_progress);
    // pretake
    $(".pagina#pretake #continuar").click(function(){goto("take");});
    // take
    $(".pagina#take #tomar").click(take_tomarFoto);
    // show
    $(".pagina#show #repetir").click(function(){goto("take");});
    $(".pagina#show #aceptar").click(function(){
        if ($(".pagina#show #termon").is(":visible")) goto("enviar");
    });
    $(".pagina#show #verterminos").click(terminos_flip);
    $(".pagina#show #cerrarterminos").click(terminos_flip);
    $(".pagina#show #termoff").click(terminos_click);
    $(".pagina#show #termon").click(terminos_click);
    
}
var timeoutid=0;

// ---------------------------------------------

function showPage(pagina) {
    $(".pagina").hide();
    $(".pagina#"+pagina).show();
}

function goto(pagina) {
    if (status==pagina) return; // no cambiar a mi mismo
    // acciones de salida del estado actual
    switch(status) {
        case "video":
            // salir del video, si o si... parar la cinta
            arduino_motor_change(false);
            break;
        default:
            break;
    }
    // cambiar de estado
    status=pagina;
    showPage(pagina);
    // acciones de entrada al estado destino
    switch(pagina) {
        case "bienvenido":
            $("*").clearQueue();
            while (timeoutid>0) window.clearTimeout(timeoutid--);
            desconectar_camara();
            //$(".pagina#bienvenido #continuar").click(function(){goto("mail");});
            break;
        case "mail":
            $(".pagina#mail #mail").text("");
            $(".pagina#mail #mailcheck")[0].value="";
            $(".pagina#mail #contador").text(contador_value);
            
            //$(".pagina#mail .tecla").click(mail_pulsarTecla);
            //$(".pagina#mail #continuar").click(mail_continuar);
            break;
        case "fotony":
            timeoutid=setTimeout(function(){goto("prevideo");},3000);
            break;
        case "prevideo":
            prevideo_init();
            break;
        case "video":
            arduino_sensor_ask();
            //arduino_sensor_change(true);
            
            //* // comentar en release
            //$(".pagina#video #alerta").hide();
            //$(".pagina#video video").get(0).play();
            //*/
            //$(".pagina#video video").get(0).addEventListener("ended",video_end);
            //$(".pagina#video video").get(0).addEventListener("timeupdate",video_progress);
            arduino_sensor_ask();   // response should start motor (or not)
            break;
        case "enhorabuena":
            //$(".pagina#enhorabuena #continuar").click(function(){goto("take");});
            timeoutid=setTimeout(function(){goto("pretake");},3000);
            break;
        case "take":
            if (take_mediaStream==null) {
                navigator.getUserMedia = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia || navigator.msGetUserMedia || navigator.oGetUserMedia;
                if (navigator.getUserMedia) {
                    //navigator.getUserMedia({video: true}, take_Video, take_Error);
                    navigator.getUserMedia({
                                                video: {
                                                    mandatory: {
                                                      minWidth: 1280,
                                                      minHeight: 720
                                                    }
                                                }
                                            }, take_Video, take_Error);
                }
                //$(".pagina#take #tomar").click(take_tomarFoto);
                $(".pagina#take #adorno").hide();
                $(".pagina#take #camara").hide();
            }
            $(".pagina#take #tomar").show();
            $(".pagina#take #n3").hide();
            $(".pagina#take #n2").hide();
            $(".pagina#take #n1").hide();
            $(".pagina#take #flash").hide();
            break;
        case "show":
            //$(".pagina#show #repetir").click(function(){goto("take");});
            //$(".pagina#show #aceptar").click(function(){goto("enviar");});
            $(".pagina#show #terminos").hide();
            $(".pagina#show #termoff").show()
            $(".pagina#show #termon").hide()
            break;
        case "enviar":
            enviar_init();
            break;
        case "gracias":
            timeoutid=setTimeout(function(){goto("bienvenido");},5000);
            break;
        default:
            break;
    }
}


// ----------------------------------------- ARDUINO
var arduino_sensor=false;
var arduino_statusRequest = "?"; //new Uint8Array(1); arduino_statusRequest[0]=2;
var arduino_motorOn = "1"; //new Uint8Array(1); arduino_motorOn[0]=1;
var arduino_motorOff = "0"; //new Uint8Array(1); arduino_motorOn[0]=0;
var serialPort;     // serial conexion link

function init_arduino() {
    require("serialport");
    var SerialPort = require("serialport").SerialPort;
    serialPort = new SerialPort(config.serial.port,{
       baudrate: config.serial.baud 
    });

    serialPort.on("open", function() {
        console.log("serial port open: "+config.serial.port+"@"+config.serial.baud);
        serialPort.on("data", function(data) {
            console.log("serial data received ("+data.length+"): "+data);
            if (data[0]==48) { // =="0"
                arduino_sensor_change(false);
            } else if (data[0]==49) {  // =="1"
                arduino_sensor_change(true);
            }
        });
        serialPort.on("close", function() {
           alert("serial port closed: "+config.serial.port+"@"+config.serial.baud);
            arduino_sensor_change(false);
        });
        
        setTimeout(arduino_sensor_ask,3000);
    });
}
function arduino_sensor_ask() {
    if (serialPort && serialPort.isOpen()) {
        serialPort.write(arduino_statusRequest, function(err,results) {
                console.log("Sending status request command: byte="+arduino_statusRequest[0]);
                if (err) console.log("   err: "+err);
                // console.log("   result: "+results);
            });
    }
}
function arduino_sensor_change(dest_value) {
    arduino_sensor=dest_value;
    console.log("sensor "+(dest_value?"ON":"OFF"));
    // informar del cambio (si segun el estado, importa)
    if (status=="video") {
        if (arduino_sensor) {
            // encender motor
            arduino_motor_change(true);
            // esconder alerta
            $(".pagina#video #alerta").hide();
            // play al video
            // (retrasar inicio 1 segundo)
            timeoutid=setTimeout(video_play,1000);
        } else {
            // parar motor
            arduino_motor_change(false);
            // mostrar alerta
            $(".pagina#video #alerta").show();
            // parar video
            $(".pagina#video video").get(0).pause();
        }
    }
}
function video_play() {
    $(".pagina#video video").get(0).play();
}
function arduino_motor_change(dest_value) {
    if (serialPort && serialPort.isOpen()) {
        var arduino_motorMode = (dest_value)?arduino_motorOn:arduino_motorOff;
        serialPort.write(arduino_motorMode, function(err,results) {
            console.log("Sending motor request command: byte="+arduino_motorMode[0]);
            if (err) console.log("   err: "+err);
            // console.log("   result: "+results);
        });
    }
}

// ----------------------------------------- MAIL

function mail_pulsarTecla(e) {
    var casilla=$(".pagina#mail #mail");
    if (e.target.id=="borrar") {
        var valor=casilla.text();
        casilla.text(valor.substr(0,valor.length-1));
    } else
        casilla.text(casilla.text()+$(e.target).text());
    $(".pagina#mail #mailcheck")[0].value=casilla.text();
}

function mail_continuar() {
    if ($(".pagina#mail form")[0].checkValidity())
        goto("prevideo");
}



// ----------------------------------------- PREVIDEO

function prevideo_init() {
    $("*").clearQueue();
    $("#n3").hide();
    $("#n2").hide();
    $("#n1").hide();
    prevideo_n1();
}

function prevideo_n1() {
    $("#n1").delay(1000).fadeIn(500,prevideo_n2);
}

function prevideo_n2() {
    $("#n2").delay(1000).fadeIn(500,prevideo_n3);
}

function prevideo_n3() {
    $("#n3").delay(1000).fadeIn(500).delay(1000).fadeIn(0,prevideo_fin);
}

function prevideo_fin() {
    goto("video");
}

// ----------------------------------------- VIDEO
function video_progress() {
    var video=$(".pagina#video video").get(0);
    $(".pagina#video #barra").attr("value",(100*video.currentTime/video.duration));
}

function video_end() {
    goto("enhorabuena");
}


// --------------------------------------------- TAKE
var take_mediaStream = null;
var take_canvas = null;

function take_Video(stream) {
    if (take_mediaStream==null && stream!=null) {
        take_mediaStream=stream;
        $(".pagina#take #camara")[0].src=window.URL.createObjectURL(take_mediaStream);
        $(".pagina#take #camara").get(0).addEventListener("timeupdate",take_progress);
        $(".pagina#take #camara").get(0).autoplay="true";
    }    
}
 
function take_progress() {
    $(".pagina#take #camara").get(0).removeEventListener("timeupdate",take_progress);
        var adorno=$(".pagina#take #adorno");
        var camara=$(".pagina#take #camara");
        camara.show();
        adorno.show();
        //adorno.offset({left:camara.offset().left, top:camara.offset().top});
        //adorno.innerWidth(camara.innerWidth());
        //adorno.innerHeight(camara.innerHeight());
}
function take_Error(e) {
    console.log("Cannot get camera: "+e);
}

function take_tomarFoto() {
    $("*").clearQueue();
    $(".pagina#take #tomar").hide();
    take_n3();
}

function take_n3() {
    $(".pagina#take #n3").fadeIn(1000).hide(0,take_n2);
}
function take_n2() {
    $(".pagina#take #n2").fadeIn(1000).hide(0,take_n1);
}
function take_n1() {
    $(".pagina#take #n1").fadeIn(1000).hide(0,take_fin);
}
function take_fin() {
    var video=$(".pagina#take #camara")[0];
    var adorno=$(".pagina#take #adorno")[0];
    
    if (take_canvas==null) take_canvas = $("<canvas width='"+adorno.width+"px' height='"+adorno.height+"px' />");
    var ctx = take_canvas.get(0).getContext('2d');
    
    // ctx.drawImage(video,(adorno.width-video.videoWidth)*0.5,54-40,video.videoWidth,video.videoHeight);
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video,(video.videoWidth-adorno.width)*0.5-video.videoWidth,54-40,video.videoWidth, video.videoHeight);
    ctx.restore();
    ctx.drawImage(adorno,0,0,adorno.width,adorno.height);
    
    $(".pagina#show #foto1").get(0).src=take_canvas.get(0).toDataURL();
    $(".pagina#show #foto2").get(0).src=take_canvas.get(0).toDataURL();
    //$(".pagina#show #foto").attr("width",video.videoWidth).attr("height",video.videoHeight);
    
    $(".pagina#take #flash").show(100).delay(100).hide(0,function() {goto("show");});
}


function terminos_flip() {
    var pagina=$(".pagina#show #terminos");
    pagina.toggle();
    /*
    if (pagina.is(":visible")) {
        // ocultar
        pagina.hide();
        $(".pagina#show #repetir").show();
        $(".pagina#show #aceptar").show();
    } else {
        // mostrar
        pagina.show();
        $(".pagina#show #repetir").hide();
        $(".pagina#show #aceptar").hide();
    }
    //*/
}

function terminos_click() {
    $(".pagina#show #termoff").toggle();
    $(".pagina#show #termon").toggle();
}

// ------------------------------------------- ENVIAR

var enviar_callbacks=0;
function enviar_init() {
    desconectar_camara(); 

    
    var destino=$(".pagina#mail input#mailcheck")[0].value;
    //if (destino==null || destino=="") destino="XXX-XXX-XXX (private email)";  // private email
    //$(".pagina#enviar #destino").text(destino);

    // incrementar contador
    contador_incrementar();
    
    enviar_callbacks=0; // esperara a que terminen los callbacks (mail y twitter)
    if (config.mail.auth_user!=null && config.mail.auth_user!="") {
    //*
    // enviar por mail...
        console.log("Enviando por mail... "+destino);
        var nodemailer = require("nodemailer");
        //var transporter = nodemailer.createTransport({
        //    service: "Gmail",
        //    auth: {
        //        user: config.mail.auth_user,
        //        pass: config.mail.auth_pass
        //    }
        //},{
        //    // default values for sendMail method
        //   from: config.mail.auth_user,
        //});
        //
        
        var transporter = nodemailer.createTransport({
            host: config.mail.server,
            port: config.mail.port,
            auth: {
                user: config.mail.auth_user,
                pass: config.mail.auth_pass
            }
        },{
            // default values for sendMail method
            from:   config.mail.auth_user
        });

        enviar_callbacks++;
        transporter.sendMail({
            to: destino,
            subject: "1/2/3 Santander",
            text: "¡Enhorabuena! Has completado tus 1/2/3 metros solidarios del Banco Santander.\nAquí tienes tu recuerdo:",
            html: "<h1>¡Enhorabuena!</h1>Has completado tus 1/2/3 metros solidarios del Banco Santander.<br/><br/>Aquí tienes tu recuerdo:<br/><img src='cid:foto_cid' />",
            attachments: [
                {
                    filename:"foto.png",
                    cid: "foto_cid", 
                    path: take_canvas.get(0).toDataURL()
                }
            ]
        }, enviar_mail);
        // AVISO... tarda en enviar la imagen (pero es en paralelo a twitter)
    //*/
    }
    
    if (config.twitter.consumer_key!=null && config.twitter.consumer_key!="") {
    /*
    // enviando a Twitter...
    // (tarda entre 3-4")
        console.log("Enviando a twitter... ");
        $(".pagina#enviar #twitter").removeClass("oculto");
        enviar_callbacks++;
        var Twitter = require("twitter");
        var client = new Twitter(config.twitter);
        // primero subir imagen
        var encodedPng = take_canvas.get(0).toDataURL("image/jpeg").split(",")[1];
        client.post("media/upload",
            {media_data: encodedPng},
            function(error, media, response){
                if (!error) {
                    // enviar tweet (con texto) y ref a la imagen subida
                    //status: "I am a tweet with random ",
                    var status = {
                        media_ids: media.media_id_string
                    }
                    client.post("statuses/update", status, enviar_twitter);
                }
            }
        );
        /*
        // SOLO TWEET - texto
        client.post("statuses/update",
            {status: "I Love Twitter"},
            enviar_twitter    
        );
        //*/
        }
    
    
    //*
        // guardar a disco
        // prepare timestamp
        var now = new Date();
        var timestamp=""+pad(now.getFullYear())+pad(now.getMonth()+1)+pad(now.getDay());
        timestamp+="-"+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds());
            console.log("Guardando en disco... "+destino+"("+timestamp+").jpg");
        // strip off the data: url prefix to get just the base64-encoded bytes
        var data=take_canvas.get(0).toDataURL("image/jpeg").split(",")[1];
        //var data = img.replace(/^data:image\/\w+;base64,/, "");
        var buf = new Buffer(data, 'base64');
        fs.mkdir(dataPath+"output"); // asegurarse carpeta destino
        fs.writeFile(dataPath+"output/"+destino+"("+timestamp+").jpg", buf);
    //*/
    
    timeoutid=setTimeout(enviar_fin,5000);
}

function pad(valor, digits) {
    if (!valor) return valor;
    valor=""+valor;
    if (!digits) digits=2;
    while (valor.length<digits) valor="0"+valor;
    return valor;
}

function desconectar_camara() {
    if (take_mediaStream!=null) {
        // desconectar camara
        take_mediaStream.stop();
        take_mediaStream=null; 
    }
}

function enviar_mail(err, info) {
    if (err) console.log(err+" ::: "+info);
    return; // no se espera realmente
    $(".pagina#enviar #destino").text($(".pagina#enviar #destino").text()+" = OK");
    enviar_callbacks--;
    if (enviar_callbacks==0) enviar_fin();
}

function enviar_twitter(error, tweet, response) {
    return; // no se espera realmente
    $(".pagina#enviar #twitter").text(" = OK");
    enviar_callbacks--;
    if (enviar_callbacks==0) enviar_fin();
}

function enviar_fin() {
    goto("gracias");
}

// ------------------------------------ GRACIAS

// ------------------------------------ CONTADOR
var contador_value=0;
function contador_leer() {
    fs.readFile(dataPath+'contador.txt', function(err, buf) {
        console.log("LEIDO: contador.txt");
        if (buf) contador_value=Number(buf.toString());
        if (!contador_value) contador_value=0;
        console.log(contador_value);
    });
}

function contador_incrementar() {
    contador_value++;
    fs.writeFile(dataPath+'contador.txt', contador_value.toString(), function(err) {
        console.log("WRITE: contador.txt");
        if (err) throw err;
        console.log(contador_value);
    });
}

