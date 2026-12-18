/* Public content loader. Defaults remain visible when the API is unavailable. */
function wireQuantityPicker(addButton,item,getOption,select){
  const wrap=document.createElement('div');wrap.className='quantity-picker';
  const controls=document.createElement('div');controls.className='qty-controls';controls.hidden=true;
  const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Remove one '+item.name);
  const count=document.createElement('span');count.setAttribute('aria-live','polite');count.textContent='0';
  const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Add one '+item.name);
  controls.append(minus,count,plus);wrap.append(addButton,controls);
  function current(){const option=getOption();return option?cart.get(item.id+'|'+option.label)?.qty||0:0}
  function sync(){const value=current(),previous=Number(count.textContent);addButton.hidden=value>0;controls.hidden=value===0;count.textContent=String(value);if(value&&value!==previous&&!reduced())count.animate([{transform:'scale(.55)',opacity:.2},{transform:'scale(1.2)',opacity:1},{transform:'scale(1)',opacity:1}],{duration:260})}
  function addOne(){const option=getOption();if(option)addMenu(item,option,wrap)}
  addButton.onclick=addOne;plus.onclick=addOne;
  minus.onclick=()=>{const option=getOption();if(!option)return;const key=item.id+'|'+option.label,entry=cart.get(key);if(!entry)return;entry.qty--;if(entry.qty<=0)cart.delete(key);updateCount();if(mode==='bag')renderBag()};
  if(select)select.addEventListener('change',sync);
  document.addEventListener('bc-cart-change',sync);sync();return wrap;
}
async function bootstrapContent(){
  const map=document.querySelector('.cinema-map-art');if(map){const center=()=>{map.scrollLeft=(map.scrollWidth-map.clientWidth)/2};center();window.addEventListener('resize',center)}
  const defaultSpecials=[
    {id:'today-1',itemId:'non-veg-biryanis-kaju-chicken-fry-biryani',title:'Kaju Chicken Fry Biryani',description:'A rich, satisfying pick for your movie day.',price:null,image:'',enabled:true},
    {id:'today-2',itemId:'non-veg-biryanis-chicken-malai-tikka-biryani',title:'Chicken Malai Tikka Biryani',description:'Creamy spice and fragrant rice.',price:null,image:'',enabled:true},
    {id:'today-3',itemId:'pulaos-gongura-kodi-pulao',title:'Gongura Kodi Pulao',description:'A bold Andhra favourite.',price:null,image:'',enabled:true}
  ];
  let content={items:{},specials:defaultSpecials};
  try{const response=await fetch('/api/content',{cache:'no-store'});if(response.ok)content=await response.json()}catch{}
  const originalNames=new Map(menuItems.map(item=>[item.id,item.name]));
  for(const item of menuItems){const override=content.items?.[item.id];if(!override)continue;
    if(override.name)item.name=override.name;
    if(override.description)item.description=override.description;
    if(override.image)item.img=override.image;
    if(Array.isArray(override.options))override.options.forEach((price,index)=>{if(item.options[index]&&Number.isInteger(price)){item.options[index].price=price;if(item.options[index].label==='Half')item.half=price;if(item.options[index].label==='Full')item.full=price}});
    item.price=item.options[0]?.price??item.price;
  }
  dishes.forEach((dish,index)=>{const item=menuItems.find(candidate=>originalNames.get(candidate.id)===dish.name&&candidate.category==='Non-Veg Biryanis');if(!item)return;dish.name=item.name;dish.img=item.img;dish.half=item.options.find(option=>option.label==='Half')?.price??dish.half;dish.full=item.options.find(option=>option.label==='Full')?.price??dish.full;const plate=plateEls[index];if(plate)plate.querySelector('img').src=dish.img});
  render();
  const host=document.getElementById('specialGrid');host.replaceChildren();
  for(const special of content.specials||[]){if(!special.enabled)continue;const item=menuItems.find(candidate=>candidate.id===special.itemId);if(!item)continue;
    const price=special.price??item.options[0]?.price;
    const card=document.createElement('article');card.className='special-card';
    const picture=document.createElement('img');picture.src=special.image||item.img;picture.alt=special.title+' — illustrative food image';picture.loading='lazy';
    const copy=document.createElement('div');copy.className='special-copy';
    const kicker=document.createElement('span');kicker.className='special-kicker';kicker.textContent='TODAY’S PICK';
    const title=document.createElement('h3');title.textContent=special.title;
    const description=document.createElement('p');description.textContent=special.description;
    const row=document.createElement('div');row.className='special-row';
    const amount=document.createElement('strong');amount.textContent=price?'₹'+price:'Ask for price';
    const button=document.createElement('button');button.type='button';button.textContent='Add to cart +';button.disabled=!price;
    row.append(amount,wireQuantityPicker(button,item,()=>({label:special.price===null?item.options[0].label:'Today’s Special',price})));
    copy.append(kicker,title,description,row);card.append(picture,copy);host.append(card);
  }
  if(!host.children.length){const empty=document.createElement('p');empty.textContent='Fresh picks are being prepared. Explore the full menu below.';host.append(empty)}
}
