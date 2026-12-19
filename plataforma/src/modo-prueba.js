// Presentation-only test mode. The stable 08 renderer, data and controls are shared.
// No mode parameter means no DOM or application-state changes.
(()=>{
  if(typeof window==='undefined'||new URLSearchParams(window.location.search).get('modo')!=='prueba')return;
  const root=document.documentElement;
  const workspace=document.querySelector('.workspace'),aside=document.querySelector('.adjustment-dock');
  const model=document.querySelector('.panels>.panel'),main=document.querySelector('main');
  if(!workspace||!aside||!model)return;
  const stableIDs=[...main.querySelectorAll('[id]')].map(node=>node.id);
  root.classList.add('minimal-test');
  document.title='EcoCorazón · Prueba';
  document.querySelector('h1 span').textContent='Prueba';
  const subtitle=document.querySelector('main>header>.muted');subtitle.textContent='Acceso libre · sin latidos';

  const options=document.createElement('details');options.id='test-options';options.className='test-options';
  const summary=document.createElement('summary');summary.textContent='Opciones · sonda, corte y piezas';
  const content=document.createElement('div');content.className='test-options-content';options.append(summary,content);
  const view=document.createElement('section');view.className='test-view-settings';
  const heading=document.createElement('h2');heading.textContent='Vista y captura';view.append(heading);
  const row=document.createElement('div');row.className='test-view-row';view.append(row);
  const navigation=model.querySelector('.model-navigation');
  row.append(navigation.querySelector('.anatomical-view-control'),document.getElementById('save-model-image'));
  const top=document.querySelector('.window-bar');
  row.append(document.getElementById('free-probe'),top.querySelector('.probe-size-control'));
  const nearby=model.querySelector('.near-controls');view.append(nearby);
  view.append(model.querySelector('.panel-options'));
  const axes=document.createElement('label');axes.className='test-axes';
  const check=document.createElement('input');check.type='checkbox';
  const compass=document.getElementById('orientation-axis');compass.hidden=true;
  check.addEventListener('change',()=>{compass.hidden=!check.checked;if(check.checked&&typeof scheduleView==='function')scheduleView();});
  axes.append(check,'Ejes del paciente');view.append(axes);
  content.append(view,aside);workspace.after(options);
  const orientation=document.getElementById('probe-orientation');view.append(orientation);
  const spatialText=document.querySelector('.panels>.panel:nth-child(2)>.orientation');
  if(spatialText)view.append(spatialText);
  const details=document.getElementById('window-details');view.append(details);
  const reference=document.getElementById('subxiphoid-reference');if(reference)view.append(reference);
  const help=aside.querySelector('.help-text');
  if(help)help.textContent='Girar y Mover controlan la vista. Mover sonda y los deslizadores ajustan el transductor.';
  const controlsButton=document.createElement('button');controlsButton.type='button';controlsButton.id='test-toggle';
  controlsButton.textContent='Opciones';controlsButton.setAttribute('aria-controls',options.id);controlsButton.setAttribute('aria-expanded','false');
  controlsButton.addEventListener('click',()=>{options.open=!options.open;});
  options.addEventListener('toggle',()=>{controlsButton.setAttribute('aria-expanded',String(options.open));});
  top.append(controlsButton);

  // Moving a control must retain its identity and all previously bound handlers.
  for(const id of stableIDs)if(!document.getElementById(id))throw new Error('Falta un control de la versión 08: '+id);
})();
