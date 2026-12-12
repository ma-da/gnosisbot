import {exercise,MemoryStore} from './workspace_sdk_cases.mjs';
await exercise(new MemoryStore(),new MemoryStore());
console.log('Workspace SDK: crypto, recovery, isolation, storage adapter, import validation PASS');
