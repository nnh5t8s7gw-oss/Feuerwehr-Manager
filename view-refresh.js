// Reconcile only the nodes that changed. In particular, keep the same DOM
// elements (and decoded image/background resources) for vehicles between ticks.
const key=node=>node.nodeType===1?node.getAttribute('data-ui-key'):null;
const compatible=(a,b)=>a.nodeType===b.nodeType&&(a.nodeType!==1||(a.localName===b.localName&&a.namespaceURI===b.namespaceURI&&key(a)===key(b)));

function patchNode(current,next){
 if(!compatible(current,next)){const replacement=next.cloneNode(true);current.replaceWith(replacement);return replacement;}
 if(current.nodeType!==1){if(current.nodeValue!==next.nodeValue)current.nodeValue=next.nodeValue;return current;}
 const oldValue=current.getAttribute('value'),oldChecked=current.hasAttribute('checked'),oldSelected=current.hasAttribute('selected');
 for(const attr of [...current.attributes])if(!next.hasAttribute(attr.name))current.removeAttribute(attr.name);
 for(const attr of next.attributes)if(current.getAttribute(attr.name)!==attr.value)current.setAttribute(attr.name,attr.value);
 // Map tiles, routes and markers have their own update cycle. Never delete
 // their children simply because the view template contains an empty layer.
 if(!current.hasAttribute('data-live-layer'))patchChildren(current,next);
 if(current.localName==='input'){
  if(oldValue!==next.getAttribute('value')&&next.getAttribute('type')!=='file')current.value=next.getAttribute('value')??'';
  if(oldChecked!==next.hasAttribute('checked'))current.checked=next.hasAttribute('checked');
 }else if(current.localName==='option'&&oldSelected!==next.hasAttribute('selected'))current.selected=next.hasAttribute('selected');
 return current;
}
export function patchChildren(parent,nextParent){
 const desired=[...nextParent.childNodes];
 const desiredKeys=new Set(desired.map(key).filter(k=>k!==null));
 for(const child of [...parent.childNodes])if(key(child)!==null&&!desiredKeys.has(key(child)))child.remove();
 // Keys are scoped to sibling lists. Use them for rooms, vehicles and map
 // markers so a newly delivered/removed vehicle cannot replace other sprites.
 const keyed=new Map([...parent.childNodes].filter(n=>key(n)!==null).map(n=>[key(n),n]));
 let cursor=parent.firstChild;
 for(const next of desired){
  const k=key(next);
  let current=k!==null?keyed.get(k):cursor&&key(cursor)===null&&compatible(cursor,next)?cursor:null;
  if(current){
   if(current!==cursor)parent.insertBefore(current,cursor);
   current=patchNode(current,next);
  }else{
   current=next.cloneNode(true);parent.insertBefore(current,cursor);
  }
  cursor=current.nextSibling;
 }
 while(cursor){const remove=cursor;cursor=cursor.nextSibling;remove.remove();}
}
export function patchHTML(target,html){
 if(!target)return;
 // Non-browser regression fixtures support markup only. In the actual DOM,
 // a detached template parses the next view without loading/replacing images.
 if(!target.ownerDocument?.createElement){if(target.innerHTML!==html)target.innerHTML=html;return;}
 const template=target.ownerDocument.createElement('template');template.innerHTML=html;
 patchChildren(target,template.content);
}
