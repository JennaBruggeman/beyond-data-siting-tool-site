 
(function(){
  const BD=window.BD=window.BD||{};
  BD.LIFT_PREVIEW=false;    
  BD.INTRO_ON=false;    
  BD.previewOn=function(){ if(BD.LIFT_PREVIEW) return true; try{ return /[?&]preview\b/.test(location.search); }catch(e){ return false; } };
  BD.previewLifted=function(){ return !!BD.LIFT_PREVIEW; };
})();
