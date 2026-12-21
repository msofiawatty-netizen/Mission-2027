// Safe localStorage writes: photos are stored as text and can hit the browser's ~5 MB limit.
export function safeSet(key:string,value:string){try{localStorage.setItem(key,value);return true}catch{window.dispatchEvent(new CustomEvent('mission-storage-full'));return false}}
