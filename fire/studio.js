import {hall} from './hall.js'
import * as T from 'three';
import {RoomEnvironment} from '../three/examples/jsm/environments/RoomEnvironment.js';
import {OrbitControls} from '../three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from '../three/examples/jsm/loaders/GLTFLoader.js';
import {V,mesh,box,clamp,ease,Operator,footprints,fixedHose} from './movement.js';
const $=s=>document.querySelector(s), el=(s,html)=>$(s).innerHTML=html;
const modes=['ตรวจแบบ 3D','จำลองการเข็น','ฝึกดับเพลิง','แบบและวัสดุ'],en=['3D INSPECTION','TROLLEY SIMULATION','FIRE DRILL SIMULATION','ENGINEERING DRAWINGS'];
const scene=new T.Scene();scene.background=new T.Color(0xe8eff6);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;$('#scene').append(renderer.domElement);
const pmrem=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;scene.environmentIntensity=.62;room.dispose();pmrem.dispose();
const cam=new T.PerspectiveCamera(33,1,.012,70),orbit=new OrbitControls(cam,renderer.domElement);orbit.enableDamping=true;orbit.minDistance=.14;orbit.maxDistance=12;
scene.add(new T.HemisphereLight(0xfffcf0,0x82928b,2.3));const sun=new T.DirectionalLight(0xfff4de,3);sun.position.set(-2,4,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4});sun.shadow.normalBias=.001;scene.add(sun);
const floor=box(scene,0xd4dce5,30,.045,30,0,-.024,0);floor.castShadow=false;
const grid=new T.GridHelper(18,90,0x9daec0,0xbac6d4);grid.position.y=.001;scene.add(grid);
const bay=new T.Group();scene.add(bay);
for(const x of [-.9,.9])box(bay,0xc8aa53,.035,.001,7,x,.002,1.5);
const bump=mesh(new T.BufferGeometry(),0x776b46,bay);
const bumpZ=1.28,bumpH=z=>Math.abs(z-bumpZ)<.14?.035*(1+Math.cos(Math.PI*(z-bumpZ)/.14))/2:0;
{const a=[],idx=[];for(let i=0;i<=40;i++){let z=bumpZ-.14+.28*i/40;for(let x of [-.64,.64])a.push(x,bumpH(z)+.001,z);if(i)idx.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1)}bump.geometry.setAttribute('position',new T.Float32BufferAttribute(a,3));bump.geometry.setIndex(idx);bump.geometry.computeVertexNormals()}
const incline=z=>Math.min(1.2,Math.max(0,z-.45))*.1;
const track=new T.Group();
bay.add(track);
box(track,0x64778c,1.28,.025,Math.hypot(1.2,.12),0,.0475,1.05).rotation.x=-Math.atan(.1);
box(track,0x64778c,1.28,.12,1.45,0,.06,2.375);
const fireBase=V(.08,.65,4.32)
const cabinet=box(bay,0x47555a,.32,.65,.24,fireBase.x,.325,fireBase.z+.03);box(cabinet,0x64706c,.25,.38,.015,0,.05,-.127);
const effects=hall(bay),operator=new Operator(scene)
let sprayClock=0,suppressed=0,previousTime=0
const metadata={"parts": {}, "route": [[0.03800000250339508, 0.7260000109672546, 0.1210000067949295], [0.03913625702261925, 0.7262839078903198, 0.12100300192832947], [0.04026268795132637, 0.7265365123748779, 0.12101166695356369], [0.04137939587235451, 0.72676020860672, 0.12102553248405457], [0.04248649254441261, 0.7269574999809265, 0.12104412913322449], [0.043584078550338745, 0.7271307110786438, 0.12106698006391525], [0.04467226192355156, 0.7272823452949524, 0.12109360843896866], [0.04575115069746971, 0.7274147868156433, 0.1211235523223877], [0.04682084918022156, 0.7275304794311523, 0.12115632742643356], [0.047881461679935455, 0.7276318073272705, 0.12119147181510925], [0.04893309623003006, 0.7277212142944336, 0.12122850120067596], [0.04997585713863373, 0.7278010845184326, 0.12126695364713669], [0.05100984871387482, 0.7278738617897034, 0.12130635231733322], [0.05203517898917198, 0.7279419898986816, 0.12134622037410736], [0.05305195227265358, 0.7280078530311584, 0.1213860884308815], [0.054060276597738266, 0.7280738949775696, 0.12142548710107803], [0.0550602562725544, 0.728142499923706, 0.12146393954753876], [0.05605199560523033, 0.7282161116600037, 0.12150096893310547], [0.05703560262918472, 0.7282971739768982, 0.12153611332178116], [0.05801118165254593, 0.7283880710601807, 0.12156888842582703], [0.058978840708732605, 0.7284912467002869, 0.12159883230924606], [0.05993868410587311, 0.7286090850830078, 0.12162546068429947], [0.060890816152095795, 0.7287440299987793, 0.12164831161499023], [0.06183534488081932, 0.7288985252380371, 0.12166690826416016], [0.06277237832546234, 0.7290749549865723, 0.12168077379465103], [0.06370201706886292, 0.7292757630348206, 0.12168943881988525], [0.0646243691444397, 0.729503333568573, 0.12169243395328522], [0.06553953886032104, 0.7297601103782654, 0.12168928235769272], [0.06644763797521591, 0.7300485372543335, 0.12167951464653015], [0.06734876334667206, 0.7303709983825684, 0.12166265398263931], [0.06824302673339844, 0.730729877948761, 0.1216382309794426], [0.06913053244352341, 0.7311276793479919, 0.1216057687997818], [0.07001138478517532, 0.7315667867660522, 0.12156479805707932], [0.07088569551706314, 0.7320495843887329, 0.12151484191417694], [0.07175356149673462, 0.7325785160064697, 0.12145543098449707], [0.07261509448289871, 0.7331560254096985, 0.1213860958814621], [0.07347039878368378, 0.7337844967842102, 0.12130635976791382], [0.07431957870721817, 0.7344663739204407, 0.12121574580669403], [0.07516274601221085, 0.7352041006088257, 0.12111379206180573], [0.07599999755620956, 0.7360000610351562, 0.1210000142455101], [0.07784594595432281, 0.7379456758499146, 0.12073300778865814], [0.07950866967439651, 0.7399387955665588, 0.12048793584108353], [0.08099766075611115, 0.7419767379760742, 0.12026239931583405], [0.08232242614030838, 0.7440568804740906, 0.12005401402711868], [0.0834924504160881, 0.7461766004562378, 0.11986038833856583], [0.0845172330737114, 0.7483332753181458, 0.11967913061380386], [0.08540627360343933, 0.7505242228507996, 0.11950785666704178], [0.08616906404495239, 0.7527468800544739, 0.11934417486190796], [0.08681509643793106, 0.7549985647201538, 0.11918569356203079], [0.08735386282205582, 0.7572766542434692, 0.11903002113103867], [0.08779487013816833, 0.75957852602005, 0.11887477338314056], [0.0881476029753685, 0.7619015574455261, 0.11871756613254547], [0.08842156082391739, 0.7642430663108826, 0.11855600029230118], [0.08862623572349548, 0.766600489616394, 0.11838769167661667], [0.08877112716436386, 0.7689711451530457, 0.11821025609970093], [0.088865727186203, 0.7713524103164673, 0.11802129447460175], [0.08891952782869339, 0.7737416625022888, 0.1178184226155281], [0.0889420285820961, 0.7761362791061401, 0.1175992488861084], [0.08894272893667221, 0.7785336375236511, 0.1173613891005516], [0.0889311134815216, 0.7809311151504517, 0.11710245162248611], [0.08891668915748596, 0.7833260297775269, 0.11682004481554031], [0.08890894055366516, 0.7857157588005066, 0.11651177704334259], [0.08891736716032028, 0.7880976796150208, 0.11617526412010193], [0.0889514684677124, 0.7904691696166992, 0.11580811440944672], [0.0890207290649414, 0.7928276062011719, 0.11540794372558594], [0.08913465589284897, 0.7951703667640686, 0.11497236043214798], [0.08930273354053497, 0.7974947690963745, 0.11449897289276123], [0.0895344614982605, 0.7997981905937195, 0.11398538947105408], [0.08983933925628662, 0.8020780682563782, 0.1134292259812355], [0.09022685885429382, 0.8043317198753357, 0.1128280907869339], [0.09070651233196259, 0.8065564632415771, 0.11217959970235825], [0.09128779172897339, 0.8087497353553772, 0.11148136109113693], [0.09198020398616791, 0.8109089136123657, 0.11073098331689835], [0.09279323369264603, 0.8130313158035278, 0.10992607474327087], [0.09373638033866882, 0.8151143193244934, 0.1090642511844635], [0.09481913596391678, 0.8171553015708923, 0.10814312100410461], [0.09605100005865097, 0.8191516399383545, 0.1071603000164032], [0.09744146466255188, 0.8211007118225098, 0.10611338913440704], [0.09900002926588058, 0.822999894618988, 0.10500000417232513], [0.09997536987066269, 0.8240957856178284, 0.1043146401643753], [0.10095618665218353, 0.8251679539680481, 0.10361532866954803], [0.10194255411624908, 0.8262151479721069, 0.1029028445482254], [0.1029345765709877, 0.827235996723175, 0.10217796266078949], [0.10393235087394714, 0.8282292485237122, 0.10144145041704178], [0.10493598133325577, 0.8291934728622437, 0.10069408267736435], [0.10594557225704193, 0.8301274180412292, 0.09993663430213928], [0.1069612205028534, 0.8310297131538391, 0.09916988015174866], [0.10798302292823792, 0.8318989872932434, 0.09839458763599396], [0.10901108384132385, 0.8327339291572571, 0.09761153161525726], [0.11004550755023956, 0.8335332274436951, 0.09682148694992065], [0.1110863909125328, 0.8342955112457275, 0.09602522850036621], [0.11213383078575134, 0.8350194096565247, 0.09522352367639542], [0.11318793147802353, 0.8357036709785461, 0.09441714733839035], [0.11424879729747772, 0.8363469243049622, 0.0936068743467331], [0.11531652510166168, 0.8369477987289429, 0.09279347211122513], [0.11639121919870377, 0.8375049829483032, 0.09197771549224854], [0.11747297644615173, 0.8380171060562134, 0.0911603793501854], [0.11856189370155334, 0.8384828567504883, 0.09034223854541779], [0.11965807527303696, 0.8389009237289429, 0.08952406048774719], [0.12076162546873093, 0.8392699360847473, 0.0887066200375557], [0.12187264114618301, 0.8395885825157166, 0.08789069205522537], [0.12299122661352158, 0.8398554921150208, 0.0870770514011383], [0.12411747872829437, 0.8400693535804749, 0.08626646548509598], [0.12525150179862976, 0.840228796005249, 0.08545970916748047], [0.1263933926820755, 0.8403325080871582, 0.08465755730867386], [0.12754325568675995, 0.8403791189193726, 0.08386077731847763], [0.12870119512081146, 0.840367317199707, 0.08307014405727386], [0.1298673003911972, 0.8402957916259766, 0.08228643238544464], [0.13104167580604553, 0.8401631712913513, 0.08151041716337204], [0.1322244256734848, 0.8399681448936462, 0.08074286580085754], [0.13341565430164337, 0.8397093415260315, 0.07998455315828323], [0.1346154510974884, 0.839385449886322, 0.07923625409603119], [0.13582393527030945, 0.838995099067688, 0.07849874347448349], [0.13704119622707367, 0.8385369777679443, 0.07777278870344162], [0.13826732337474823, 0.838009774684906, 0.07705916464328766], [0.13950243592262268, 0.8374121189117432, 0.07635864615440369], [0.14074662327766418, 0.836742639541626, 0.07567200064659119], [0.1419999897480011, 0.8360000848770142, 0.07500000298023224], [0.14308197796344757, 0.835293173789978, 0.07443657517433167], [0.14410285651683807, 0.8345529437065125, 0.07392104715108871], [0.14506474137306213, 0.8337801098823547, 0.07345172017812729], [0.1459697037935257, 0.8329755067825317, 0.07302689552307129], [0.1468198448419571, 0.8321399092674255, 0.07264488190412521], [0.14761723577976227, 0.8312740921974182, 0.07230397313833237], [0.14836397767066956, 0.8303788900375366, 0.07200247794389725], [0.1490621417760849, 0.8294550776481628, 0.07173869013786316], [0.14971382915973663, 0.8285034894943237, 0.0715109184384346], [0.1503211259841919, 0.8275249004364014, 0.07131746411323547], [0.15088610351085663, 0.8265200853347778, 0.07115662097930908], [0.15141086280345917, 0.82548987865448, 0.07102669775485992], [0.15189749002456665, 0.8244351148605347, 0.0709259957075119], [0.15234805643558502, 0.8233565092086792, 0.07085281610488892], [0.15276466310024261, 0.8222549557685852, 0.07080546021461487], [0.15314939618110657, 0.82113116979599, 0.07078222185373306], [0.15350434184074402, 0.8199859857559204, 0.070781409740448], [0.1538315862417221, 0.8188202381134033, 0.07080133259296417], [0.15413321554660797, 0.8176347017288208, 0.07084028422832489], [0.15441131591796875, 0.8164301514625549, 0.07089656591415405], [0.15466797351837158, 0.8152074217796326, 0.07096847891807556], [0.1549052745103836, 0.8139672875404358, 0.07105432450771332], [0.15512530505657196, 0.8127105832099915, 0.07115241140127182], [0.15533015131950378, 0.8114380836486816, 0.07126103341579437], [0.1555219143629074, 0.8101506233215332, 0.07137849181890488], [0.15570266544818878, 0.8088489174842834, 0.07150309532880783], [0.15587449073791504, 0.807533860206604, 0.07163313776254654], [0.15603947639465332, 0.806206226348877, 0.0717669278383255], [0.15619972348213196, 0.8048667907714844, 0.07190275937318802], [0.1563573032617569, 0.8035163879394531, 0.07203894108533859], [0.15651430189609528, 0.8021557927131653, 0.07217377424240112], [0.15667282044887543, 0.8007857799530029, 0.07230556011199951], [0.1568349301815033, 0.7994071841239929, 0.07243259251117706], [0.15700273215770721, 0.7980207800865173, 0.07255318015813828], [0.15717829763889313, 0.796627402305603, 0.07266562432050705], [0.15736372768878937, 0.7952278852462769, 0.07276822626590729], [0.15756109356880188, 0.7938229441642761, 0.07285928726196289], [0.157772496342659, 0.7924134135246277, 0.07293710857629776], [0.15800002217292786, 0.7910001277923584, 0.0729999989271164], [0.15840046107769012, 0.7884937524795532, 0.07310513406991959], [0.15875688195228577, 0.7860400676727295, 0.0732237845659256], [0.15907101333141327, 0.7836360931396484, 0.07335551083087921], [0.1593445986509323, 0.7812789678573608, 0.07349985092878342], [0.15957939624786377, 0.7789658308029175, 0.073656365275383], [0.15977716445922852, 0.7766937613487244, 0.07382459938526154], [0.15993966162204742, 0.774459958076477, 0.07400409877300262], [0.16006863117218018, 0.7722615003585815, 0.07419441640377045], [0.16016581654548645, 0.7700955271720886, 0.07439510524272919], [0.16023299098014832, 0.7679591774940491, 0.07460570335388184], [0.16027188301086426, 0.7658495903015137, 0.07482577115297318], [0.16028426587581635, 0.7637639045715332, 0.07505485415458679], [0.16027188301086426, 0.7616992592811584, 0.07529249787330627], [0.16023649275302887, 0.7596527934074402, 0.0755382552742958], [0.16017983853816986, 0.7576215863227844, 0.07579167187213898], [0.1601036787033081, 0.7556027770042419, 0.07605230063199997], [0.16000977158546448, 0.7535935640335083, 0.07631968706846237], [0.15989986062049866, 0.7515910267829895, 0.07659338414669037], [0.15977570414543152, 0.7495923042297363, 0.07687293738126755], [0.15963906049728394, 0.7475944757461548, 0.0771578997373581], [0.1594916731119156, 0.7455947399139404, 0.0774478167295456], [0.15933530032634735, 0.743590235710144, 0.07774224132299423], [0.1591716855764389, 0.7415780425071716, 0.0780407190322876], [0.15900258719921112, 0.739555299282074, 0.07834280282258987], [0.15882976353168488, 0.7375192046165466, 0.07864803820848465], [0.15865495800971985, 0.7354668378829956, 0.07895597815513611], [0.15847992897033691, 0.7333953380584717, 0.07926616817712784], [0.15830641984939575, 0.7313017845153809, 0.07957816123962402], [0.15813620388507843, 0.7291833758354187, 0.07989150285720825], [0.15797100961208344, 0.727037250995636, 0.08020574599504471], [0.15781261026859283, 0.7248604893684387, 0.08052043616771698], [0.1576627492904663, 0.7226502299308777, 0.08083512634038925], [0.15752317011356354, 0.7204036116600037, 0.08114936202764511], [0.1573956459760666, 0.7181177735328674, 0.08146268874406815], [0.15728190541267395, 0.7157898545265198, 0.08177466690540314], [0.1571837216615677, 0.7134169936180115, 0.08208483457565308], [0.15710283815860748, 0.7109963297843933, 0.08239274471998215], [0.1570410132408142, 0.7085249423980713, 0.08269795030355453], [0.15699999034404755, 0.7059999704360962, 0.08299999684095383]], "hoseLength": 0.3290947334755713};
const gltf=await new GLTFLoader().loadAsync('../CO2_TROLLEY_REV12_A5.glb');const model=gltf.scene,rig=new T.Group(),axle=V(0,.0889,-.032);scene.add(rig);rig.add(model);model.position.copy(axle).multiplyScalar(-1);rig.position.copy(axle);
const byName={},parts=metadata.parts;
model.traverse(o=>{byName[o.name]=o;if(o.name==='Studio_Floor')o.visible=false;if(o.isMesh){o.receiveShadow=true;o.castShadow=true}});
for(const name of Object.keys(parts)){if(!byName[name])byName[name]=byName[T.PropertyBinding.sanitizeNodeName(name)]}const hornNames=['CO2_Discharge_Horn','Horn_Insulated_Grip','Horn_Grip_Collar'];const horn=new T.Group();model.add(horn);horn.position.set(.157,.707,.083);model.updateWorldMatrix(true,true);hornNames.forEach(n=>horn.attach(byName[n]));
const pin=byName.Safety_Pin,ring=byName.Pull_Ring,lever=byName.Operating_Lever;
const leverPivot=new T.Group();model.add(leverPivot);leverPivot.position.set(.004,.749,.121);model.updateWorldMatrix(true,true);leverPivot.attach(lever);
const origPin=pin.position.clone(),origRing=ring.position.clone(),rest=horn.position.clone(),hose=byName.CO2_Hose;
const tube=mesh(new T.BufferGeometry(),0x202525,scene);const W=(x,y,z)=>model.localToWorld(V(x,y,z));const point=(o,v)=>o.localToWorld(v.clone());
let mode=0,time=0,running=false,speed=1,angle=15,slope=false,terrain=false,follow='Follow Camera',manual=false,valve=false,selected='',dim=false,hide=false,color='เดิม',lastDist=0,contactStatus={},lastFps=0,manualStage=0;
const stageText=['เข้าพื้นที่ฝึก','จอดโดยเว้นทางออก','ตั้งรถแนวตั้ง','หยิบหัวฉีด','ปลดสลักนิรภัย','จับด้ามฉนวน','เล็งฐานไฟ','บีบคันฉีดและส่าย','หยุดฉีด','ตรวจสถานการณ์'];
const stageTimes=[0,6.8,7.3,8.4,10,11,12,13,16,17];
const overlays=new T.Group();scene.add(overlays);
const dimDefs=[[V(-.165,0,.27),V(-.165,1.1,.27),'1,100 mm'],[V(-.165,.03,.29),V(.185,.03,.29),'350 mm'],[V(.225,.04,-.121),V(.225,.04,.211),'331.9 mm']];
for(const [a,b] of dimDefs){const dir=b.clone().sub(a).normalize(),tick=Math.abs(dir.y)>.5?V(.014,0,0):V(0,.012,0);const geo=new T.BufferGeometry().setFromPoints([a,b,a.clone().sub(tick),a.clone().add(tick),b.clone().sub(tick),b.clone().add(tick)]);overlays.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x156555})))}
const buttons=(arr,fn)=>arr.map(([id,label])=>'<button data-'+fn+'="'+id+'">'+label+'</button>').join('');
function camera(dir='Isometric',target=V(0,.55,.04),distance=2.34){
 const ds={Isometric:[1,.48,1.65],Front:[0,.001,1],Rear:[0,.001,-1],Left:[-1,.001,0],Right:[1,.001,0],Top:[0,1,.0001]};
 cam.position.copy(target).add(V(...(ds[dir]||ds.Isometric)).normalize().multiplyScalar(distance));orbit.target.copy(target);orbit.update();$('#viewtag').textContent=dir.toUpperCase()}
const note=s=>'<div class="note">'+s+'</div>',row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
function syncVis(){for(const [n,p] of Object.entries(parts)){if(parseInt(p.group)>=11)byName[n].visible=!(mode===0&&hide)}}
function simPanel(){el('#panel','<h2>'+(mode===1?'ทดสอบการเคลื่อนที่':'พื้นที่ฝึกโรงงาน')+'</h2><div id="phase" class="note"></div>'+(mode===1?'<label>ความเร็ว <output id="speedval"></output><input id="speed" type="range" min=".5" max="1.6" step=".1"></label><label>มุมเอียง <output id="angleval"></output><input id="angle" type="range" min="5" max="30" step="1"></label><label>เส้นทาง<select id="terrain"><option>พื้นเรียบ</option><option>ลูกระนาด</option><option>ทางลาด</option></select></label>':'<label>การสาธิต<select id="auto"><option>Auto Demonstration</option><option>Manual Control</option></select></label><div id="manualtools"></div>')+'<label>กล้อง<select id="follow"><option>Follow Camera</option><option>Side View</option><option>Front Three-quarter View</option><option>Wide Shot</option><option>Cinematic Auto Camera</option></select></label><div class="muted">'+(mode===1?'จำลองการเคลื่อนที่เท่านั้น ไม่ใช่ผลทดสอบความแข็งแรง ความมั่นคง หรือการรับน้ำหนัก':'ระยะประมาณ 2 ม. ใช้จำลองภาพเท่านั้น ไม่รับรองระยะปลอดภัยจริง ไม่รับรองประสิทธิภาพการดับเพลิงหรือใช้แทนการฝึกอบรมจริง')+'</div>');
 el('#tools','<button id="start" class="primary">▶ เริ่ม</button><button id="pause">หยุดชั่วคราว</button><button id="reset">↺ เริ่มใหม่</button><span id="clock"></span>');$('#start').onclick=()=>{if(time>=(mode===1?10:18))time=0;running=true};$('#pause').onclick=()=>running=false;$('#reset').onclick=()=>reset();
 $('#follow').onchange=e=>follow=e.target.value;
 if(mode===1){for(const key of ['speed','angle']){let e=$('#'+key);e.value=key==='speed'?speed:angle;e.oninput=()=>{if(key==='speed')speed=+e.value;else angle=+e.value;$('#'+key+'val').textContent=e.value+(key==='speed'?'×':'°')};e.oninput()}$('#terrain').value=slope?'ทางลาด':terrain?'ลูกระนาด':'พื้นเรียบ';$('#terrain').onchange=e=>{reset();terrain=e.target.selectedIndex>0;slope=e.target.selectedIndex===2}}
 else{$('#auto').onchange=e=>{manual=!!e.target.selectedIndex;reset();manualTools()};manualTools()}
}
function manualTools(){el('#manualtools',manual?'<button id="next">ขั้นถัดไป →</button><label>ส่ายหัวฉีด<input id="aim" type="range" min="-1" max="1" value="0" step=".02"></label><button id="spray">กดค้างเพื่อฉีด</button>':'');$('#start').hidden=false;$('#pause').hidden=false;if(manual){$('#next').onclick=()=>{manualStage=Math.min(9,manualStage+1);time=stageTimes[manualStage]+.15;running=false};$('#spray').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);valve=true};$('#spray').onpointerup=$('#spray').onpointercancel=()=>valve=false}}
function reset(){sprayClock=0;suppressed=0;previousTime=0;running=false;time=0;manualStage=0;valve=false;if($('#aim'))$('#aim').value=0}
function switchMode(m){if(mode===2){cam.zoom=1;cam.updateProjectionMatrix()}mode=m;reset();manual=false;hide=false;dim=false;color='เดิม';syncVis();follow='Follow Camera';el('#tabs',buttons(modes.map((t,i)=>[i,'<span>0'+(i+1)+'</span>'+t]),'mode'));$('#tabs').children[m].className='on';$('#title').textContent=modes[m];$('#kicker').textContent=en[m];$('#asideTitle').textContent=['MODEL INSPECTOR','TRANSPORT CONTROLS','SCENARIO CONTROLS','ENGINEERING REVIEW'][m];$('#stage').hidden=m===3;$('#docs').hidden=m!==3;el('#dim','');if(m===0){inspect();camera()}else if(m<3){simPanel();$('#viewtag').textContent='VISUAL SIMULATION'}else {sheet=1;drawDocs()}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mode!=null)switchMode(+b.dataset.mode);if(b.dataset.view)camera(b.dataset.view)});
$('#full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()};$('#present').onclick=()=>document.body.classList.toggle('presentation');
let down;renderer.domElement.onpointerdown=e=>down=[e.clientX,e.clientY];renderer.domElement.addEventListener('pointerup',e=>{if(mode||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return;const r=renderer.domElement.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),cam);for(const hit of rc.intersectObject(model,true)){let o=hit.object;while(o&&!parts[o.name])o=o.parent;if(o&&o.visible){details(o.name);break}}});
function motion(){
 const sim=mode===1||mode===2,fire=mode===2,t=sim?time:0,push=ease((t-2.5)/4.3),distance=push*2.22;
 const leaning=ease((t-1.65)/.85)*(1-ease((t-6.8)/1.45));const ramp=(!fire&&terrain&&!slope)?ease(Math.min((distance-.67)/.20,(1.65-distance)/.16)):0;let tilt=((fire?15:angle)+(30-angle)*ramp)*Math.PI/180*leaning;
 const ground=z=>mode===1&&terrain?(slope?incline(z):bumpH(z)):0;
 // Wheel centre follows the upper envelope of the bump over the tire contact arc.
 let lift=0;if(mode===1&&terrain)for(let i=-20;i<=20;i++){const dx=.0889*i/20;lift=Math.max(lift,ground(distance+axle.z+dx)+Math.sqrt(Math.max(0,.0889**2-dx**2))-.0889)}
 rig.position.copy(axle).add(V(0,lift,distance));rig.rotation.x=-tilt;
 for(const side of ['L','R'])byName['Wheel_Rotation_'+side].rotation.x=(distance+(mode===1&&slope?incline(distance+axle.z)*(Math.sqrt(1.01)-1)*10:0))/.0889+tilt;
 model.updateWorldMatrix(true,true);bay.visible=sim;operator.root.visible=sim;track.visible=mode===1&&slope;bump.visible=mode===1&&terrain&&!slope;cabinet.visible=fire;
 const take=fire?ease((t-8.4)/1.3):0,aim=fire?ease((t-11.7)/1.25):0;
 const discharging=fire&&t>=13&&t<16&&(!manual||valve);
 const sweep=manual?+($('#aim')?.value||0):Math.sin((t-13)*3.2);
 horn.position.copy(rest).add(V(.072*ease((t-8.7)/.9)*Number(fire),(.0008*ease((t-8.4)/.28)+.0352*ease((t-9.25)/.48)+.176*aim)*Number(fire),.093*aim)); const aimPoint=fireBase.clone().add(V(.085*sweep,0,0))
 const targetDirection=model.worldToLocal(aimPoint.clone()).sub(horn.position).normalize()
 horn.quaternion.identity().slerp(new T.Quaternion().setFromUnitVectors(V(0,-1,0),targetDirection),aim);
 leverPivot.rotation.z=discharging?.14:0;
 const pull=fire?ease((t-10)/.65):0;pin.position.copy(origPin).add(V(0,0,.045*pull));ring.position.copy(origRing).add(V(0,0,.045*pull));
 model.updateWorldMatrix(true,true);
 const direct=point(horn,V()),start=W(...metadata.route[0]),end=direct;
 let hoseLength=metadata.hoseLength;
 tube.visible=take>0;hose.visible=!tube.visible&&!(mode===0&&hide);
 if(tube.visible){const pts=fixedHose(start,end,metadata.hoseLength);
 hoseLength=pts.slice(1).reduce((s,v,i)=>s+v.distanceTo(pts[i]),0);
 const path=new T.CurvePath();for(let i=1;i<pts.length;i++)path.add(new T.LineCurve3(pts[i-1],pts[i]));tube.geometry.dispose();tube.geometry=new T.TubeGeometry(path,48,.005,8,false)}
 const approach=ease(t/1.65);const bar=[-.041,.041].map(x=>W(x,1.0841,-.0493294));const work=fire?ease((t-7.95)/1.15):0;
 const baseZ=-1.2+.73*approach+distance-.96*Math.sin(tilt),body=V(.395*ease(work*1.6),ground(baseZ),baseZ+.49*ease((work-.3)/.7));
 const grip=point(horn,V(0,-.0245,0)),valvePos=W(-.035,.758,.121),pinPos=W(0,.743,.145+.045*pull);
 const pinReach=ease((t-9.55)/.45)*(1-ease((t-10.7)/.45));const hands=bar.map((v,i)=>body.clone().add(V(i?.20:-.20,.97,.07)).lerp(v,ease((t-.87)/.76)).lerp(i?grip:valvePos.clone().lerp(pinPos,pinReach),work));
 // Worker-only clearance path. Trolley motion and equipment targets stay in world coordinates.
 const walking=baseZ+1.2,feet=footprints(0,baseZ,walking,ground)
 const settle=ease((t-6.8)/1.1)
 if(fire){
  const phase=(start,end)=>ease((t-start)/(end-start))
  body.x=.47*phase(7.95,8.75)
  body.z=baseZ+.60*phase(8.36,9.18)
  for(const [i,p] of feet.entries()){
   const side=i?1:-1
   p.lerp(V(.125*side,0,baseZ+.09*side),settle)
   if(t>=7.95){
    const step=i?phase(7.95,8.52):phase(8.52,9.13)
    p.x+=.47*ease(step*1.65)
    p.z+=.60*ease((step-.33)/.67)
    p.y=.075*Math.sin(Math.PI*step);p.swing=Math.sin(Math.PI*step)
   }
   if(t<1.65){
    hands[i].copy(body).add(V(side*.2,.97,.07)).lerp(bar[i].clone().add(V(0,.105,-.04)),phase(.76,1.42)).lerp(bar[i],phase(1.42,1.65))
   }else if(t>7.95){
    const end=i?grip:valvePos.clone().add(V(-.012,.03,.018)).lerp(pinPos.clone().add(V(0,.043,.026)),pinReach)
    hands[i].copy(bar[i]).add(V(0,.12*phase(7.95,8.09),-.005*phase(7.95,8.09)))
      .lerp(W(i?.4:.236,1.18,-.135),phase(8.14,8.53))
      .lerp(W(i?.32:.236,.98,i?.13:.24),phase(8.5,8.93))
      .lerp(end,phase(8.93,9.18))
   }
  }
 }
 operator.pose(body,hands,feet,work)
 if(fire){
   const release=1-ease((t-1.54)/.10)+ease((t-7.85)/.10)-ease((t-8.89)/.23)
   for(const {hand:g} of operator.sides){
    const mesh=g.children[0],pos=mesh.geometry.attributes.position
    const a=mesh.userData.rest??=pos.array.slice()
    for(let i=0;i<pos.count;i++){
     const y=a[i*3+1],z=a[i*3+2],u=release*ease((.017-y)/.033)
     if(z>0)pos.setXYZ(i,a[i*3],y+u*.023,z+u*.035)
     else if(y<-.009)pos.setXYZ(i,a[i*3],y+u*.008,z-u*.025)
    }
    pos.needsUpdate=true
   }
   const hand=operator.sides[1].hand
   hand.quaternion.slerp(horn.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.PI/2)),work)
 }
 grid.visible=!sim;const mouth=point(horn,V(0,-.305,0)),axis=mouth.clone().sub(grip).normalize();
 if(sim){
   if(!manual)suppressed=ease((t-13.1)/2.9)
   else if(discharging){sprayClock+=frameDelta;suppressed=Math.min(1,sprayClock/2.8)}
   previousTime=t
   effects(manual&&discharging?sprayClock:t,fire,mouth,axis,discharging?1:0,1-suppressed,feet,ground,rig.position.z,fireBase,mouth.distanceTo(aimPoint))
   const target=V(.08,.85+lift,distance-.21+.5*work)
   if(fire)target.z=(distance-.48+fireBase.z)/2
   const cinematic=follow==='Cinematic Auto Camera'
   const heading=cinematic?1.95-1.27*ease(t/(fire?18:10)):follow==='Side View'?Math.PI/2:follow==='Front Three-quarter View'?.68:1.2-.38*work
   let radius=(follow==='Wide Shot'?5.15:3.65)*Math.max(1,.89/cam.aspect)
   if(fire){
     const span=fireBase.z-distance+1.78
     radius=Math.max(radius,span/(.54*cam.aspect)+.55,4.45)
     if(follow==='Wide Shot')radius*=1.18
   }
   if(fire){
     const inside=Math.min(6.65,radius)
     cam.zoom=inside/radius
     cam.updateProjectionMatrix()
     radius=inside
   }
   const offset=V(radius*Math.sin(heading),cinematic?.53+.47*Math.cos(t*.24):.53+1.5*work,radius*Math.cos(heading))
   const blend=time===0?1:1-Math.exp(-Math.min(.1,frameDelta)*8)
   cam.position.lerp(offset.add(target),blend)
   orbit.target.lerp(target,blend)
   $('#clock').textContent=t.toFixed(1)+' s';
 $('#phase').textContent=fire?stageText[stageTimes.reduce((a,k,i)=>t>=k?i:a,0)]:(t<1.65?'เดินเข้าหาด้ามจับ':t<2.5?'จับด้ามและเอียงรถ':t<6.8?'เข็นไปตามเส้นทาง':t<8.25?'หยุดและตั้งรถ':'จอดรถ')}
 overlays.visible=mode===0&&dim;
 if(overlays.visible){const r=$('#scene').getBoundingClientRect();el('#dim',dimDefs.map(([a,b,label])=>{const v=a.clone().lerp(b,.5).project(cam);return '<span class="dimlabel" style="left:'+((v.x+1)*r.width/2)+'px;top:'+((1-v.y)*r.height/2)+'px">'+label+'</span>'}).join(''))}else if($('#dim').childElementCount)el('#dim','');
 const torso=body.clone().add(V(0,1.1-.27*work,0))
 const cylinder=rig.localToWorld(V(0,.35,.12))
 const torsoClearance=Math.hypot(torso.x-cylinder.x,torso.z-cylinder.z)-.26
 const horizontal=p=>Math.hypot(p.x-fireBase.x,p.z-fireBase.z)
 const drill=fire?{
  stance:horizontal(feet[0].clone().lerp(feet[1],.5)),
  nearestFoot:Math.min(...feet.map(horizontal)),
  axle:horizontal(rig.position),
  tray:horizontal(W(0,0,.121)),
  aimError:mouth.clone().addScaledVector(axis,mouth.distanceTo(aimPoint)).distanceTo(aimPoint),
  gripError:operator.sides[1].hand.position.distanceTo(grip),
  hoseSlack:metadata.hoseLength-start.distanceTo(end)
 }:null
 contactStatus={drill,torsoClearance,lift,mode,time,tilt,distance,wheelRotation:byName.Wheel_Rotation_R.rotation.x,hoseLength,endpointDistance:start.distanceTo(end),hoseLimit:metadata.hoseLength,handGripGap:Math.max(...hands.map((h,i)=>h.distanceTo(bar[i]))),footMin:Math.min(...feet.map(p=>p.y-ground(p.z))),parts:Object.keys(parts).length,discharging};
}
new ResizeObserver(()=>{let {width,height}=$('#scene').getBoundingClientRect();if(width&&height){renderer.setSize(width,height,false);cam.aspect=width/height;cam.updateProjectionMatrix()}}).observe($('#scene'));
switchMode(2);let prev=performance.now(),frameN=0,frameStart=prev;
let frameDelta=.016;function loop(now){requestAnimationFrame(loop);let dt=Math.min(.35,(now-prev)/1000);prev=now;frameDelta=dt;if(mode===3)return;if(running){if(manual){time=Math.min((stageTimes[manualStage+1]??18)-.01,time+dt);if(time>=(stageTimes[manualStage+1]??18)-.01)running=false}else time=Math.min(mode===1?10:18,time+dt*(mode===1?speed:1));if(time>=(mode===1?10:18))running=false}
 motion();orbit.update();renderer.render(scene,cam);frameN++;if(now-frameStart>=1000){lastFps=frameN*1000/(now-frameStart);frameN=0;frameStart=now;if(lastFps<19&&renderer.getPixelRatio()>1.01)renderer.setPixelRatio(Math.max(1,renderer.getPixelRatio()*.82))}}
window.studioQA={sample(m,t,opts={}){if(mode!==m)switchMode(m);time=t;slope=!!opts.slope;terrain=slope||!!opts.bump;motion();return contactStatus},get fps(){return lastFps},get info(){return contactStatus},get master(){return model},reset:()=>switchMode(2)};requestAnimationFrame(loop);


