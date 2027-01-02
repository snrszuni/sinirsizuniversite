/* Uygulama kurulumu ve kendiliğinden güncelleme */
(function(){
  "use strict";
  var acilis = Date.now(), teklif = null;
  var kurulu = window.matchMedia && matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  var android = /Android/i.test(navigator.userAgent), ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  var dugme = document.getElementById("kurBtn"), pencere = document.getElementById("kurModal");

  if("serviceWorker" in navigator && location.protocol.indexOf("http") === 0){
    navigator.serviceWorker.register("sw.js", {updateViaCache:"none"}).then(function(k){
      document.addEventListener("visibilitychange", function(){
        if(document.visibilityState !== "visible") return;
        k.update().catch(function(){});
        // Uygulama günlerce açık kalabilir: altı saatten eskiyse dönüşte yenile
        var ara = document.getElementById("ara");
        if(navigator.onLine && Date.now() - acilis > 6*3600*1000 && !(ara && ara.value)) location.reload();
      });
    }).catch(function(){});
  }

  function goster(){ if(dugme && !kurulu) dugme.style.display = "inline-block"; }
  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); teklif = e; goster(); });
  window.addEventListener("appinstalled", function(){ dugme.style.display = "none"; });
  if(android || ios) goster();
  if(dugme) dugme.addEventListener("click", function(){
    if(teklif){ teklif.prompt(); teklif = null; return; }
    var adimlar = ios
      ? ["Bu sayfayı <strong>Safari</strong> ile aç.", "Alttaki <strong>Paylaş</strong> simgesine dokun.", "<strong>Ana Ekrana Ekle</strong>'yi seç, sonra <strong>Ekle</strong>'ye dokun."]
      : ["Bu sayfayı <strong>Chrome</strong> ile aç.", "Sağ üstteki <strong>⋮</strong> menüsüne dokun.", "<strong>Ana ekrana ekle</strong>'yi, sonra <strong>Yükle</strong>'yi seç."];
    document.getElementById("kurAdim").innerHTML = adimlar.map(function(a){ return "<li>"+a+"</li>"; }).join("");
    pencere.style.display = "flex";
  });
  if(pencere) pencere.addEventListener("click", function(e){ if(e.target === pencere) pencere.style.display = "none"; });
})();
