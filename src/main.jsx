import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './app.css';

const categories = {medical:'Medical emergency',security:'Security concern',fire:'Fire or smoke',other:'Other incident'};
const initialUsers = [
  {username:'demo_student',role:'Student',first:'Alex',last:'Santos',email:'student@example.com',phone:'0917 000 0000'},
  {username:'demo_admin',role:'Administrator',first:'Taylor',last:'Reyes',email:'admin@example.com',phone:'0917 000 0001'},
];
const initialReports = [
  {id:1,reporter:'demo_student',category:'medical',location:'Library, ground floor',description:'Fictional practice report: a student felt dizzy near the reading area.',latitude:'',longitude:'',accuracy:'',status:'unverified',created:'2026-12-18T09:15:00'},
  {id:2,reporter:'demo_student',category:'security',location:'Main campus gate',description:'Fictional practice report: an unattended bag was found near the entrance.',latitude:'',longitude:'',accuracy:'',status:'confirmed',created:'2026-12-17T14:30:00',reviewer:'demo_admin',remarks:'Practice review completed.',reviewed:'2026-12-17T15:00:00'},
];
function useStored(key, fallback) {
  const [value,setValue] = useState(()=>{try {const val=localStorage.getItem(key);return val?JSON.parse(val):fallback;}catch{return fallback;}});
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}},[key,value]);
  return [value,setValue];
}
const go = path => { location.hash=path; };
const pathNow = () => location.hash.slice(1) || '/';
function Link({to,button=false,children}){ return <a href={'#'+to} className={button?'button':undefined}>{children}</a>; }
function Card({children,form=false}){return <section className={'card'+(form?' form-card':'')}>{children}</section>;}
function Field({label,name=label,type='text',value,onChange,help,required=true,...rest}){
  return <div><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} value={value} onChange={e=>onChange(e.target.value)} required={required} {...rest}/>{help&&<span className="helptext">{help}</span>}</div>;
}
function TextArea({label,name,value,onChange,required=true,rows=4,maxLength=2000}){
  return <div><label htmlFor={name}>{label}</label><textarea id={name} value={value} onChange={e=>onChange(e.target.value)} required={required} rows={rows} maxLength={maxLength}/></div>;
}
function Details({items}){return <dl>{items.map(([label,val])=><React.Fragment key={label}><dt>{label}</dt><dd>{val||'—'}</dd></React.Fragment>)}</dl>;}
const readableDate = v => new Date(v).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});
function ReportDetails({report:r}){return <Details items={[
 ['Status',<span className="status">{r.status}</span>],['Incident type',categories[r.category]],['Location',r.location],['Description',<span className="description">{r.description}</span>],
 ['GPS coordinates',r.latitude!==''&&r.longitude!==''?r.latitude+', '+r.longitude:'Unavailable'],...(r.accuracy!==''?[['Reported GPS accuracy',r.accuracy+' m']]:[]),['Submitted',readableDate(r.created)]
 ]}/>;}
function SignIn({users,login,setNotice}){
 const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState('');
 const submit=e=>{e.preventDefault();const user=users.find(u=>u.username===username.trim());if(!user||password!=='demo1234')return setError('Enter a demo username and the demo password.');login(user.username);setNotice('Signed in successfully.');};
 return <Card form><h1>Sign in</h1><p>Access your Alerto campus safety account.</p><form className="fields" onSubmit={submit}>
  <Field label="Username" name="username" value={username} onChange={setUsername} autoComplete="username"/>
  <Field label="Password" name="password" type="password" value={password} onChange={setPassword} autoComplete="current-password"/>
  {error&&<p role="alert" className="error">{error}</p>}<button>Sign in</button></form>
  <p>New to Alerto? <Link to="/register">Create a student account</Link>.</p>
  <div className="demo"><h2>Demo access</h2><p>Use fictional accounts only. Demo password: <strong>demo1234</strong></p><div className="actions"><button onClick={()=>login('demo_student')}>Student demo</button><button onClick={()=>login('demo_admin')}>Administrator demo</button></div></div>
 </Card>;
}
function Register({users,register}){
 const [v,setV]=useState({username:'',email:'',password:'',confirm:''}),[error,setError]=useState('');
 const update=k=>value=>setV(s=>({...s,[k]:value}));
 function submit(e){e.preventDefault();if(users.some(u=>u.username.toLowerCase()===v.username.trim().toLowerCase()||u.email.toLowerCase()===v.email.trim().toLowerCase()))return setError('Username or email already exists.');if(!/^[\w.@+-]+$/.test(v.username.trim()))return setError('Enter a valid username.');if(v.password!==v.confirm)return setError('Passwords do not match.');register({username:v.username.trim(),email:v.email.trim(),role:'Student',first:'',last:'',phone:''});}
 return <Card form><h1>Create a student account</h1><p>Use fictional details for this frontend demo.</p><form className="fields" onSubmit={submit}>
  <Field name="username" label="Username" value={v.username} onChange={update('username')} maxLength={150} help="Letters, digits and @/./+/-/_ only."/>
  <Field name="email" label="Email" type="email" value={v.email} onChange={update('email')}/>
  <Field name="password" label="Password" type="password" value={v.password} onChange={update('password')} minLength={8} help="At least 8 characters; demo passwords aren't stored."/>
  <Field name="confirm" label="Password confirmation" type="password" value={v.confirm} onChange={update('confirm')} minLength={8}/>
  {error&&<p role="alert" className="error">{error}</p>}<button>Create account</button></form><p>Already registered? <Link to="/login">Sign in</Link>.</p></Card>;
}
function Dashboard({user,count}){
 return user.role==='Student'?<><h1>Student dashboard</h1><p>Welcome, {user.first||user.username}.</p>
 <Card><h2>Campus incidents</h2><p><Link to="/reports/new" button>Submit an SOS report</Link></p><Link to="/reports">My SOS reports</Link></Card>
 <Card><h2>Your contact details</h2><p>Keep your email and phone number current so campus staff can reach you.</p><Link to="/profile" button>View your profile</Link></Card></>:
 <><h1>Administrator dashboard</h1><div className="grid"><Card><h2>Campus incidents</h2><p>Review SOS reports and record a final decision.</p><Link to="/review" button>Review reports</Link></Card><Card><h2>Student accounts</h2><p className="stat">{count}</p><p>Student accounts registered in Alerto.</p></Card><Card><h2>Your profile</h2><p>Review or update your administrator contact details.</p><Link to="/profile" button>View your profile</Link></Card></div></>;
}
function Profile({user}){return <Card form><h1>My profile</h1><Details items={ [['Username',user.username],['Role',user.role],['Name',[user.first,user.last].filter(Boolean).join(' ')],['Email',user.email],['Contact number',user.phone]]}/><Link to="/profile/edit" button>Edit profile</Link></Card>;}
function EditProfile({user,users,save}){
 const [v,setV]=useState(user),[error,setError]=useState('');
 const update=k=>value=>setV(s=>({...s,[k]:value}));
 function submit(e){e.preventDefault();if(users.some(u=>u.username!==user.username&&u.email.toLowerCase()===v.email.trim().toLowerCase()))return setError('That email is already in use.');if(v.phone&&!/^\+?[0-9][0-9 ()-]*$/.test(v.phone))return setError('Enter a valid phone number.');save({...v,email:v.email.trim()});}
 return <Card form><h1>Edit profile</h1><form className="fields" onSubmit={submit}><Field label="First name" name="first" value={v.first} onChange={update('first')} required={false}/><Field label="Last name" name="last" value={v.last} onChange={update('last')} required={false}/><Field label="Email" name="email" type="email" value={v.email} onChange={update('email')}/><Field label="Contact number" name="phone" type="tel" required={false} maxLength={25} value={v.phone} onChange={update('phone')}/>{error&&<p role="alert" className="error">{error}</p>}<button>Save changes</button><Link to="/profile">Cancel</Link></form></Card>;
}
function ReportList({reports,admin}){return <><h1>{admin?'Review SOS reports':'My SOS reports'}</h1>{!admin&&<p><Link to="/reports/new" button>New SOS report</Link></p>}<div className="grid">{reports.length===0?<p>{admin?'No SOS reports have been submitted.':'You have no SOS reports yet.'}</p>:reports.map(r=><Card key={r.id}><h2><Link to={admin?'/review/'+r.id:'/reports/'+r.id}>{admin?'SOS report':categories[r.category]} #{r.id}</Link></h2>{admin?<><p>{categories[r.category]} · <span className="status">{r.status}</span></p><p>{r.location} · {r.reporter}</p></>:<><p>{r.location} · <span className="status">{r.status}</span></p><p>{readableDate(r.created)}</p></>}</Card>)}</div></>;}
function ReportForm({report,save}){
 const [v,setV]=useState(report||{category:'',location:'',description:'',latitude:'',longitude:'',accuracy:''}),[error,setError]=useState(''),[gps,setGps]=useState(''),[busy,setBusy]=useState(false);
 const update=k=>value=>setV(s=>({...s,[k]:value}));
 function clear(){setV(s=>({...s,latitude:'',longitude:'',accuracy:''}));setGps('GPS cleared. Enter the campus location manually.');}
 function capture(){if(!navigator.geolocation){setGps('GPS unavailable; use manual location.');return;}setBusy(true);setGps('Getting your location…');navigator.geolocation.getCurrentPosition(({coords})=>{setV(s=>({...s,latitude:coords.latitude.toFixed(6),longitude:coords.longitude.toFixed(6),accuracy:coords.accuracy.toFixed(2)}));setGps('Approximate coordinates added.');setBusy(false);},()=>{setGps('GPS unavailable; enter the campus location manually.');setBusy(false);},{timeout:10000,maximumAge:0});}
 function submit(e){e.preventDefault();if(!v.location.trim()||!v.description.trim())return setError('Enter a campus location and description.');if((v.latitude==='')!==(v.longitude==='') || (v.accuracy!==''&&v.latitude===''))return setError('Enter both coordinates or leave all GPS fields blank.');save({...v,location:v.location.trim(),description:v.description.trim()});}
 return <Card form><h1>{report?'Edit SOS report':'Submit an SOS report'}</h1><form className="fields" onSubmit={submit}>
  <div><label htmlFor="category">Category</label><select id="category" required value={v.category} onChange={e=>update('category')(e.target.value)}><option value="">---------</option>{Object.entries(categories).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></div>
  <Field label="Location" name="location" value={v.location} onChange={update('location')} maxLength={150} help="Enter the campus building, room, or nearest landmark."/>
  <TextArea label="Description" name="description" value={v.description} onChange={update('description')}/>
  <Field label="Latitude" name="latitude" type="number" value={v.latitude} onChange={update('latitude')} required={false} min={-90} max={90} step="0.000001"/>
  <Field label="Longitude" name="longitude" type="number" value={v.longitude} onChange={update('longitude')} required={false} min={-180} max={180} step="0.000001"/>
  <Field label="GPS accuracy in meters" name="accuracy" type="number" value={v.accuracy} onChange={update('accuracy')} required={false} min={0} step="0.01"/>
  <p>GPS is optional. Please use fictional coordinates or manual location for the classroom demo.</p><p className="actions"><button type="button" disabled={busy} onClick={capture}>Use my GPS location</button><button type="button" className="quiet" disabled={busy} onClick={clear}>Use manual location (clear GPS)</button></p>{gps&&<p role="status">{gps}</p>}{error&&<p role="alert" className="error">{error}</p>}
  <button type="submit">Save report</button><Link to="/reports">Cancel</Link></form></Card>;
}
function ReportView({report:r}){return <Card form><h1>SOS report #{r.id}</h1><ReportDetails report={r}/>{r.status==='unverified'&&<p className="actions"><Link to={'/reports/'+r.id+'/edit'} button>Edit report</Link><Link to={'/reports/'+r.id+'/delete'}>Delete report</Link></p>}<Link to="/reports">Back to my reports</Link></Card>;}
function DeleteReport({report:r,remove}){return <Card form><h1>Delete SOS report #{r.id}?</h1><p>This permanently removes the demo report.</p><div className="actions"><button onClick={remove}>Delete report</button><Link to={'/reports/'+r.id}>Cancel</Link></div></Card>;}
function ReviewDetail({report:r,save}){
 const [decision,setDecision]=useState(''),[remarks,setRemarks]=useState('');
 return <Card form><h1>Review SOS report #{r.id}</h1><p>Reported by {r.reporter}</p><ReportDetails report={r}/>
 {r.status==='unverified'?<form className="fields" onSubmit={e=>{e.preventDefault();save(decision,remarks);}}><div><label htmlFor="decision">Decision</label><select required id="decision" value={decision} onChange={e=>setDecision(e.target.value)}><option value="">---------</option><option value="confirmed">Confirm</option><option value="dismissed">Dismiss</option></select></div><TextArea label="Remarks" name="remarks" value={remarks} onChange={setRemarks} required={false} rows={3} maxLength={500}/><p>This decision is final.</p><button>Save decision</button></form>:<><p>Reviewed {readableDate(r.reviewed)} by {r.reviewer}.</p>{r.remarks&&<p>{r.remarks}</p>}</>}
 <p><Link to="/review">Back to reports</Link></p></Card>;
}
function ErrorPage({code}){return <Card><h1>{code===403?'Access denied':code===500?'500 · Something went wrong':'404 · Page not found'}</h1><p>{code===403?'Your account does not have permission to access this page.':code===500?'Alerto could not complete your request. Please try again later.':'The page or report is not available. Check the address or return to your dashboard.'}</p><Link to="/" button>Return to dashboard</Link></Card>;}
function App(){
 const [path,setPath]=useState(pathNow),[users,setUsers]=useStored('alerto-users-v1',initialUsers),[reports,setReports]=useStored('alerto-reports-v1',initialReports),[session,setSession]=useStored('alerto-session-v1',null),[notice,setNotice]=useState('');
 const user=users.find(u=>u.username===session),admin=user?.role==='Administrator';
 useEffect(()=>{const handler=()=>{setPath(pathNow());window.scrollTo(0,0);};window.addEventListener('hashchange',handler);return()=>window.removeEventListener('hashchange',handler);},[]);
 function login(username){setSession(username);go('/');}
 function logout(){setSession(null);setNotice('Signed out.');go('/login');}
 function announce(message,to){setNotice(message);go(to);}
 let page;
 if(path==='/500')page=<ErrorPage code={500}/>;
 else if(!user){page=path==='/register'?<Register users={users} register={u=>{setUsers(s=>[...s,u]);login(u.username);setNotice('Demo account created. Use demo1234 for future demo sign-ins.');}}/>:<SignIn users={users} login={login} setNotice={setNotice}/>;}
 else if(path==='/'||path==='/dashboard'||path==='/login'||path==='/register')page=<Dashboard user={user} count={users.filter(u=>u.role==='Student').length}/>;
 else if(path==='/profile')page=<Profile user={user}/>;
 else if(path==='/profile/edit')page=<EditProfile key={user.username} user={user} users={users} save={u=>{setUsers(s=>s.map(x=>x.username===u.username?u:x));announce('Profile updated.','/profile');}}/>;
 else if(path==='/403')page=<ErrorPage code={403}/>;
 else if((path==='/review'||path.startsWith('/review/'))&&!admin||(path==='/reports'||path.startsWith('/reports/'))&&admin)page=<ErrorPage code={403}/>;
 else if(path==='/reports')page=<ReportList reports={reports.filter(r=>r.reporter===session)} admin={false}/>;
 else if(path==='/review')page=<ReportList reports={reports} admin/>;
 else if(path==='/reports/new')page=<ReportForm key="new" save={r=>{const id=Math.max(0,...reports.map(x=>x.id))+1;setReports(s=>[{...r,id,reporter:session,status:'unverified',created:new Date().toISOString()},...s]);announce('SOS report saved.','/reports/'+id);}}/>;
 else {const match=path.match(/^\/(reports|review)\/(\d+)(?:\/(edit|delete))?$/);const r=match&&reports.find(x=>x.id===Number(match[2])&&(admin||x.reporter===session));
  if(!r)page=<ErrorPage code={404}/>;
  else if(match[1]==='review'&&!match[3])page=<ReviewDetail key={r.id} report={r} save={(decision,remarks)=>{setReports(s=>s.map(x=>x.id===r.id&&x.status==='unverified'?{...x,status:decision,remarks,reviewer:session,reviewed:new Date().toISOString()}:x));setNotice('Review decision saved.');}}/>;
  else if(match[1]==='review')page=<ErrorPage code={404}/>;
  else if(match[3]&&r.status!=='unverified')page=<ErrorPage code={403}/>;
  else if(match[3]==='edit')page=<ReportForm key={'edit'+r.id} report={r} save={next=>{setReports(s=>s.map(x=>x.id===r.id&&x.status==='unverified'?next:x));announce('Report updated.','/reports/'+r.id);}}/>;
  else if(match[3]==='delete')page=<DeleteReport report={r} remove={()=>{setReports(s=>s.filter(x=>x.id!==r.id||x.status!=='unverified'));announce('Report deleted.','/reports');}}/>;
  else page=<ReportView report={r}/>;
 }
 useEffect(()=>{document.title=(document.querySelector('h1')?.textContent||'Campus safety')+' | Alerto';});
 return <><header className="site-header"><nav className="nav" aria-label="Main navigation"><a className="brand" href="#/"><span aria-hidden="true">A</span> Alerto</a><div className="nav-links">{user?<><Link to={admin?'/review':'/reports'}>{admin?'Review SOS reports':'My SOS reports'}</Link><Link to="/">Dashboard</Link><Link to="/profile">Profile</Link><button className="quiet" onClick={logout}>Sign out</button></>:<><Link to="/login">Sign in</Link><Link to="/register">Register</Link></>}</div></nav></header>
 <main><p className="notice">Classroom assessment demo only. Use fictional accounts and reports, not real emergencies or personal information.</p>{notice&&<p className="notice" role="status" onClick={()=>setNotice('')}>{notice} <button type="button" className="quiet" aria-label="Dismiss message">Dismiss</button></p>}{page}</main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
