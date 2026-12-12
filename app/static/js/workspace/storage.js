// One atomic snapshot per account. v1 is for bounded structured data, not media.
export class IndexedStore {
  constructor(name='gnosis.workspace.v1'){this.name=name;this.db=null;}
  async open(){
    if(this.db)return this.db;
    const db=await new Promise((resolve,reject)=>{
      const r=indexedDB.open(this.name,1);
      r.onupgradeneeded=()=>r.result.createObjectStore('workspaces',{keyPath:'account'});
      r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
      r.onblocked=()=>reject(Error('Workspace database upgrade blocked'));
    });
    db.onversionchange=()=>{db.close();if(this.db===db)this.db=null;};this.db=db;return db;
  }
  async get(account){
    const db=await this.open();return new Promise((resolve,reject)=>{
      const tx=db.transaction('workspaces','readonly'),r=tx.objectStore('workspaces').get(account);
      tx.oncomplete=()=>resolve(r.result??null);tx.onabort=()=>reject(tx.error??Error('Read aborted'));
    });
  }
  async replace(account,expected,next,guard=()=>{}){
    const db=await this.open();return new Promise((resolve,reject)=>{
      const tx=db.transaction('workspaces','readwrite'),store=tx.objectStore('workspaces'),r=store.get(account);let err;
      r.onsuccess=()=>{try{
        guard();if((r.result?.revision??null)!==expected)throw Error('Workspace changed in another tab; retry');
        if(next===null)store.delete(account);else store.put(next);
      }catch(e){err=e;tx.abort();}};
      tx.oncomplete=()=>resolve();tx.onabort=()=>reject(err??tx.error??Error('Write aborted'));
    });
  }
}
