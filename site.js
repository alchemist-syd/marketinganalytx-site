/* Marketing Analytx — site behaviour: mobile nav, scroll reveal. */
(function(){
  var hdr=document.querySelector('.hdr'),tog=document.querySelector('.navtoggle');
  if(tog&&hdr){tog.addEventListener('click',function(){var o=hdr.classList.toggle('open');tog.setAttribute('aria-expanded',o?'true':'false')})}
  var els=document.querySelectorAll('[data-reveal]');
  if(!els.length)return;
  if(!('IntersectionObserver'in window)||window.matchMedia('(prefers-reduced-motion:reduce)').matches){
    for(var i=0;i<els.length;i++)els[i].classList.add('in');return;
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var d=parseInt(e.target.getAttribute('data-reveal')||'0',10)||0;
      setTimeout(function(){e.target.classList.add('in')},d);
      io.unobserve(e.target);
    })
  },{rootMargin:'0px 0px -12% 0px',threshold:.08});
  for(var j=0;j<els.length;j++)io.observe(els[j]);
})();
