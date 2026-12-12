// Canonical, reusable Soul Work birth/profile schema. All fields optional.
const str=(v,n)=>{if(v==null)return '';if(typeof v!=='string'||v.length>n)throw Error('Invalid profile field');return v.trim();};
export function parseCoordinate(v,min,max){
 if(v==null||v==='')return null;
 if(typeof v!=='number'&&typeof v!=='string')throw Error('Invalid coordinate');
 let x;
 if(typeof v==='number')x=v;
 else {const t=v.trim();if(!t)return null;
  if(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t))x=Number(t);
  else {const m=t.match(/^(\d{1,3})\s*[°º]\s*(\d{1,2})\s*['′’]\s*(\d{1,2}(?:\.\d+)?)\s*["″”]\s*([NSEW])$/i);
   if(!m)throw Error('Use decimal degrees or DMS, e.g. 40° 30′ 18″ N');
   const [,degrees,minutes,seconds,dir]=m, h=dir.toUpperCase();
   if(Number(minutes)>=60||Number(seconds)>=60||!(max===90?'NS':'EW').includes(h))throw Error('Invalid coordinate direction, minutes or seconds');
   x=(Number(degrees)+Number(minutes)/60+Number(seconds)/3600)*('SW'.includes(h)?-1:1);
  }
 }
 if(!Number.isFinite(x)||x<min||x>max)throw Error('Coordinate outside range');return x;
}
const coord=parseCoordinate;
export function normalizeProfile(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid profile');
 const b=input.birth??{};if(typeof b!=='object'||Array.isArray(b))throw Error('Invalid birth details');
 const date=str(b.date,10),time=str(b.time,5),timezone=str(b.timezone,100),certainty=str(b.certainty,20)||'unknown';
 if(date){const d=new Date(date+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==date)throw Error('Invalid birth date');}
 if(time&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Invalid birth time');
 if(!['exact','approximate','unknown'].includes(certainty)||(!time&&certainty!=='unknown'))throw Error('Choose birth time certainty');
 if(timezone){if(!/^(?:UTC|[A-Za-z_+-]+(?:\/[A-Za-z0-9_+-]+)+)$/.test(timezone))throw Error('Use an IANA timezone, e.g. America/Chicago');try{new Intl.DateTimeFormat('en',{timeZone:timezone});}catch{throw Error('Unknown IANA timezone');}}
 const lat=coord(b.latitude,-90,90),lon=coord(b.longitude,-180,180);if((lat===null)!==(lon===null))throw Error('Enter both coordinates or neither');
 return {schema:'gnosis.soul.profile.v1',name:str(input.name,120),birth:{date,time,certainty,place:str(b.place,300),latitude:lat,longitude:lon,timezone},values:str(input.values,4000),intentions:str(input.intentions,4000),interests:str(input.interests,4000),about:str(input.about,4000)};
}
export function birthSignature(profile){const b=normalizeProfile(profile).birth;return JSON.stringify([b.date,b.time,b.certainty,b.latitude,b.longitude,b.timezone]);}
export function chartSummary(chart,profile){if(!chart||typeof chart!=='object'||!profile)return null;if(chart.birth_signature!==birthSignature(profile))return null;const fields=[chart.type,Array.isArray(chart.profile)?chart.profile.join('/'):chart.profile,chart.authority];return fields.filter(x=>typeof x==='string'&&x.length<=100).join(' · ')||null;}
