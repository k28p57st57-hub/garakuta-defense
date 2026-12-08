import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const status=document.getElementById('modelstatus'),input=document.getElementById('modelFile');
let renderer,scene,camera,template,clock=0,loadID=0;const actors=new Map();
try{
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(640,640,false);renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 scene=new T.Scene();camera=new T.OrthographicCamera(-320,320,320,-320,.1,2000);camera.position.set(0,0,900);
 scene.add(new T.HemisphereLight(0xfff2db,0xa1a8b9,3));
 const key=new T.DirectionalLight(0xffe5c0,3);key.position.set(-150,350,500);scene.add(key);
 const fill=new T.DirectionalLight(0xffffff,1.5);fill.position.set(300,50,250);scene.add(fill);
 renderer.domElement.addEventListener('webglcontextlost',()=>{window.guard3D.ready=false;status.textContent='3D描画停止：ページを再読み込みしてください'});
}catch(e){status.textContent='この端末では3D描画を開始できませんでした';throw e}
const loader=new GLTFLoader();
function clear(){for(const root of actors.values())scene.remove(root);actors.clear()}
function install(gltf){let obj=gltf.scene;obj.updateMatrixWorld(true);const box=new T.Box3().setFromObject(obj),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());if(!Number.isFinite(size.y)||size.y<.00001)throw Error('Invalid model');
 const unit=new T.Group();obj.position.sub(new T.Vector3(center.x,box.min.y,center.z));unit.add(obj);unit.scale.setScalar(47/Math.max(size.y,size.x*.86));unit.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();for(const mat of [].concat(o.material)){if('metalness' in mat)mat.metalness*=.45;}}});template=unit;clear();window.guard3D.ready=true;status.textContent='3Dモデル表示中：ブリキの門番'}
function load(url,local=false){let id=++loadID;status.textContent='3Dモデル読み込み中…';loader.load(url,g=>{if(local)URL.revokeObjectURL(url);if(id!==loadID)return;try{install(g)}catch(e){status.textContent='モデルの形式を確認してください'}},undefined,()=>{if(local)URL.revokeObjectURL(url);if(id===loadID)status.textContent='門番のGLBを選択すると3D表示できます'})}
function actor(a){let root=new T.Group(),tilt=new T.Group(),yaw=new T.Group();root.add(tilt);tilt.add(yaw);yaw.add(template.clone(true));scene.add(root);root.userData={tilt,yaw};actors.set(a,root);return root}
window.guard3D={ready:false,canvas:renderer.domElement,draw(allies,dt){clock+=dt;let seen=new Set();for(const a of allies){if(a.id!==0)continue;if(a.hp<=0&&!(a.fall>0))continue;seen.add(a);let root=actors.get(a)||actor(a);let {tilt,yaw}=root.userData;a.swing=Math.max(0,(a.swing||0)-dt);a.hit=Math.max(0,(a.hit||0)-dt);if(a.hp<=0)a.fall=Math.max(0,(a.fall||0)-dt);let angle=a.face??Math.atan2(a.x-320,a.y-320),s=Math.sin(a.swing/.32*Math.PI),h=Math.sin(a.hit/.25*Math.PI),dead=a.hp<=0?1-a.fall/.65:0;root.position.set(a.x-320+Math.sin(angle)*(s*8-h*4),320-a.y-13-Math.cos(angle)*(s*8-h*4)+Math.sin(clock*3+a.slot)*1.5*(1-dead),a.y*.08);tilt.rotation.set(.48+s*.13-h*.13,0,dead*1.5);yaw.rotation.y=angle;root.scale.setScalar(1-dead*.25);}
for(const [a,root] of actors)if(!seen.has(a)){scene.remove(root);actors.delete(a)}renderer.render(scene,camera)}};
input.addEventListener('change',()=>{const f=input.files?.[0];if(f)load(URL.createObjectURL(f),true)});load('./'+encodeURIComponent('ブリキの門番（軽量）.glb'));
