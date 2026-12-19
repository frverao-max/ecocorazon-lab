el('whole-heart').onclick=()=>{el('clip').checked=false;el('isolate-slice').checked=false;el('split').value=0;alignSection=false;clippingInitialized=false;schedule();};
el('flip-cut').onclick=()=>{if(!el('clip').checked){el('clip').checked=true;updateClipping(frame());}clippingSide*=-1;schedule();};
