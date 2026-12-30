function enter(){
 const code=location.hash.slice(1).toUpperCase()
 Groups.home(/^[A-Z2-9]{10}$/.test(code)?code:'')
}
window.addEventListener('hashchange',enter)
window.addEventListener('pageshow',e=>{if(e.persisted)enter()})
enter()
