import {exercise} from './workspace_sdk_cases.mjs';
import {IndexedStore} from '../app/static/js/workspace/storage.js';
const a='workspace-test-'+crypto.randomUUID(),b='workspace-test-'+crypto.randomUUID();
const first=new IndexedStore(a),second=new IndexedStore(b);
try {await exercise(first,second);document.body.textContent='PASS: browser IndexedDB and Web Crypto';}
catch(e){document.body.textContent='FAIL: '+e.stack;}
finally{first.db?.close();second.db?.close();indexedDB.deleteDatabase(a);indexedDB.deleteDatabase(b);}
