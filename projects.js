// Localized strings are [한국어, English]. Store IDs and versions match app-store-sources.json.
const portfolio = {
  pitch: {
    title:'PitchVibe', store:6762507174, version:'2.6', platform:'iPhone · Apple Watch',
    screens:6, video:'clips/pitch.mp4', videoLabel:['타이머 설정과 시작','Setting a timer'],
    tagline:['손목으로 느끼는 발표 타이머','A silent presentation timer'],
    description:[
      '발표 중에 시계를 몇 번이나 내려다보나요? PitchVibe는 미리 정한 시점에 손목을 두드려 남은 시간을 알려줍니다. 화면 가장자리의 선은 시간이 흐를수록 짧아집니다. 자주 하는 발표는 시간과 알림을 프리셋으로 저장해 바로 시작할 수 있습니다.',
      'How often do you check the clock while presenting? Set a few checkpoints and feel a tap on your wrist as you reach each one. A shrinking border shows the time remaining. Save your timing and alerts as a preset for your next talk.'
    ]
  },
  jul: {
    title:'Julsai', store:6791138988, version:'0.5.10', platform:'Mac', screens:5,
    video:['clips/julsai-ko.mp4','clips/julsai-en.mp4'], videoLabel:['편집과 소스 모드','Editing and source mode'],
    tagline:['읽고 쓰는 Mac용 마크다운 편집기','A Markdown editor for Mac'],
    description:[
      'Mac에서 Markdown 문서를 읽다가 고치고 싶은 문장을 누르면 그 자리에서 바로 쓸 수 있습니다. 표와 수식, 코드도 글 안에서 확인하고, 원문이 필요할 땐 소스 모드로 전환합니다. 여러 문서를 탭으로 열어 두고 오갈 수도 있습니다.',
      'Click a sentence in a Markdown document and start editing it in place. Tables, equations and code stay in the flow of the text. Switch to source mode for the raw Markdown or move between documents in tabs.'
    ]
  },
  visit: {
    title:'Little Visit', upcoming:true, version:'1.5', platform:'Mac', icon:'little-visit-icon.png',
    video:['clips/visit-ko.mp4','clips/visit-en.mp4'], videoLabel:['앱 미리보기','App preview'],
    localizedFiles:[
      'little-visit/01-little-break.png','little-visit/02-pet-sunny.png','little-visit/03-my-friends.png',
      'little-visit/04-break-schedule.png','little-visit/05-discover-friends.png'
    ],
    labels:[['마일로의 방문','Milo visits'],['써니 쓰다듬기','Pet Sunny'],['내 친구들','My friends'],
      ['휴식 시간 설정','Break schedule'],['새 친구 만나기','Meet new friends']],
    tagline:['쉬는 시간에 찾아오는 고양이와 강아지','A cat or dog visits you at break time'],
    description:[
      '쓰던 문서 위로 고양이 마일로가 걸어옵니다. 강아지 써니는 숫자가 빼곡한 표 위에 자리를 잡습니다. 포인터로 등을 쓰다듬거나 잠시 나란히 쉬어 보세요. Mac에서 누구와 얼마나 자주, 몇 분씩 쉴지 정할 수 있습니다.',
      'Milo the cat walks across your document. Sunny the puppy settles down on a spreadsheet. Stroke their back with the pointer or simply sit together for a moment. Choose who visits your Mac, how often they come by and how long you rest.'
    ]
  },
  talkie: {
    title:'Talkie', store:6798574594, version:'1.0.1', platform:'iPhone', screens:5, koreanOnly:true,
    video:'clips/talkie.mp4', videoLabel:['첫 사용 안내','Getting started'],
    team:['Grace','Heen','Kaelyn','Kevin','Qwerty'],
    tagline:['말을 멈추면 대답이 들리는 가상 통화','A simulated call that follows your pauses'],
    description:[
      '혼자 이동할 때 미리 고른 대화로 가상 통화를 시작할 수 있습니다. 내가 말을 마치고 잠시 쉬면 다음 목소리가 들립니다. 자주 쓰는 대화는 홈 화면 위젯에서 바로 열 수 있습니다.',
      'Choose a conversation for a simulated call when you’re out on your own. Talkie waits for a pause in your speech before playing the next recorded line. A Home Screen widget opens a favorite scenario directly.'
    ]
  },
  air: {
    title:'AirGiggle', store:6796133953, version:'1.0.5', platform:'iPhone', screens:3,
    video:'clips/air.mp4', videoLabel:['아기 옷장','Baby’s wardrobe'],
    tagline:['아이폰이 공중에 뜬 시간을 재는 게임','A game of airtime'],
    description:[
      'iPhone을 공중으로 살짝 던졌다가 다시 받는 게임입니다. 가속도 센서가 공중에 떠 있던 시간을 합산하고, 목표에 가까워지면 아기가 웃습니다. 0.5초부터 10초까지 스무 개의 스테이지가 이어집니다.',
      'A gentle toss and catch sends the baby into the air. The iPhone accelerometer adds up the time spent airborne, and the baby giggles as you approach the goal. Twenty stages range from half a second to ten seconds.'
    ]
  },
  saber: {
    title:'Saber Duel', store:6811942408, version:'1.0.2', platform:'iPhone', screens:3,
    video:'clips/saber.mp4', videoLabel:['손잡이 바꾸기','Switching hilts'],
    team:['Junghan Kang (Karl)'],
    tagline:['소리와 진동으로 즐기는 2인 대결','A duel with sound and haptics'],
    description:[
      '두 사람의 iPhone이 연결되면 손잡이의 램프가 초록색으로 바뀌고 움직임에 따라 소리와 진동이 달라집니다. Karl은 초기 프로토타입과 타격 감지, 오디오 처리를 맡았습니다. 손잡이 아래쪽을 가로로 밀면 다른 디자인을 고를 수 있습니다.',
      'When two nearby iPhones connect, the light on the hilt turns green. Sound and haptics follow each movement. Karl built the original prototype, hit detection and audio processing. Swipe near the base to switch hilts.'
    ]
  },
};
const pages='https://lepurecafe.github.io/';
const localizedSite=dir=>[pages+dir+'/?lang=ko',pages+dir+'/?lang=en'];
const regionalSite=dir=>[pages+dir+'/',pages+dir+'/en/'];
const film=['프로모션 영상','Campaign film'];
Object.assign(portfolio.visit,{site:localizedSite('cat-break-site'),promo:'the-little-pause.mp4',poster:'film-cover.jpg'});
portfolio.pitch.site=localizedSite('PitchVibe');
portfolio.jul.site=localizedSite('julsai');
portfolio.air.site=regionalSite('AirGiggle');
portfolio.talkie.site=pages+'Talkie/';
Object.assign(portfolio.saber,{
  site:regionalSite('saber-duel-site'),promo:'saber-duel-intro.mp4',poster:'nearby-players.png',
  credit:['홍보 영상의 칼날과 빛은 연출 효과입니다. 앱에서는 소리와 진동으로 대결합니다.','The blades and lighting in the film are visual effects. Duels use sound and haptics in the app.']
});
portfolio.rhythm={
  title:'RhythmTago', display:['리듬타고','RhythmTago'], platform:'Mac', store:6814340508,
  site:'https://rhythmtago.netlify.app/', promo:'rhythm.mp4', poster:'game.png',
  promoLabel:['공식 트레일러','Official trailer'],
  art:['stage-1.png','stage-4.png','game.png'],
  labels:[['스테이지 1','Stage 1'],['스테이지 4','Stage 4'],['합주','On stage']],
  team:['Linkku','Roro','Siu','Frisson','Hida'],
  tagline:['한 번 듣고, 같은 리듬으로 대답해 봐!','Listen once. Tap it back!'],
  description:['무대 위 악기들이 먼저 한 소절을 들려줍니다. 귀로 박자를 기억했다가 내 차례에 그대로 연주해 보세요. 리듬타고 팀과 함께 만든 Mac용 리듬 게임으로, 음악과 사운드 작업에 참여했습니다.','Listen to the band play a phrase, remember the beat and play it back on your turn. We worked with Team RhythmTago on music and sound for this rhythm game for Mac.']
};
portfolio.sky={
  title:'Skyward Tower',display:['하늘탑','Skyward Tower'],platform:'Mac',site:regionalSite('skyward-tower-site'),
  stage:['개발 중','In development'],
  tagline:['여섯 명이 함께 쌓는 하늘까지의 계단','Six builders, one staircase to the sky'],
  description:['누군가는 벽돌을 나르고, 누군가는 도르래를 당깁니다. 등대 옆 작업장에서 출발해 탑을 한 바퀴씩 감싸는 계단을 쌓아 올립니다. 혼자서도, 최대 여섯 명이 함께해도 좋습니다.','Haul bricks, pull the rope and lay the next stair. Start beside the lighthouse and wrap a staircase around the tower. Build on your own or with up to five other players.']
};
portfolio.fall={
  title:'Fall',display:['하늘 끝의 너','Fall'],stage:['개발 중','In development'],version:'0.3.1',platform:'Mac',
  art:['side-281.png','ledge-116.png','ledge-226.png'],labels:[['지붕 위','Rooftop'],['매달리기','Hanging on'],['오르기','Climbing']],
  tagline:['빈 개집에서 시작된 모험','A climb that starts at an empty doghouse'],
  description:['떠나보낸 반려견을 다시 만나기 위해 하늘로 오릅니다. 의자와 자동차, 악기가 뒤엉킨 탑에서 손끝이 닿는 모서리를 찾아 다음 발판에 올라서는 1인용 3D 플랫포머입니다.','Climb into the sky to bring your dog back. Find a ledge to grab among the furniture, cars and instruments that make up the tower in this single-player 3D platformer.']
};
const editions=[
  {key:'visit',title:'Little<br>Visit',copy:['맥에 찾아온<br>작은 친구, 마일로','Meet Milo, a little<br>visitor on your Mac'],note:['쉬는 시간의 새 얼굴','A friend at break time'],color:'#ffc5d8'},
  {key:'rhythm',title:'Rhythm<br>Tago',copy:['박자를 타고<br>무대 위로!','Catch a beat.<br>Take the stage!'],note:['연주와 리듬을 타고','Catch the rhythm'],color:'#a9dff4'},
  {key:'pitch',title:'Pitch<br>Vibe',copy:['손목으로 느끼는<br>발표의 리듬','A gentle tap to<br>keep you on time'],note:['발표의 타이밍','Perfect timing'],color:'#e0d3ff'}
];
// Short features share the reader and, where useful, its still-image viewer.
// No product status, collaborator or public link is inferred from a local build.
portfolio.audio={
  title:'Instruments & effects',display:['악기와 이펙트','Instruments & effects'],
  heading:['Reverb 01S · 여운','Reverb 01S'],platform:'Mac',stage:['음악 도구 9종','Nine music tools'],
  tagline:['연주할 땐 잔향을 낮추고 음이 멎으면 여운을 살리는 리버브입니다. 딜레이와 신시사이저도 만들었습니다.','Let the reverb bloom between notes. Explore the delays and synthesizers in the same collection.'],
  files:['notes/reverb.png','notes/delay.png','notes/synth.jpg'],
  labels:[['Reverb 01S · 여운','Reverb 01S · Classic'],['Delay 03S · 회랑','Delay 03S · Analog'],['Synth 02 · 결','Synth 02']],
  description:[
    '〈여운〉은 연주가 커질 때 잔향을 낮추고, 음이 멎으면 잔향을 다시 살릴 수 있는 리버브입니다. 딜레이 〈파문〉·〈시차〉·〈회랑〉은 소리를 반복하고, 〈맥박〉은 연주의 한 대목을 붙잡아 리듬을 만듭니다. 〈압력〉과 〈요동〉으로 강약과 음색을 다듬고, 신시사이저 〈이음〉과 〈결〉로 단선율과 화음을 연주합니다.',
    'Reverb 01S can pull the reverb back as you play and let it swell between notes. Delay 01S, 02S and 03S shape echoes. Repeat 01 turns a fragment into a rhythm. Dynamics 01 and Modulation 01 shape the attack and tone. Play a single line on Synth 01 or voice a chord on Synth 02.'
  ]
};
// Editorial media. Paths below are relative to assets/issue8 unless rooted in assets/.
const still=(file,ko,en,wide=true)=>({file,label:[ko,en],wide});
const reel=(file,ko,en,duration,poster,wide=true,track)=>({
  ...still(file+'.mp4',ko,en,wide),duration,poster:poster||file+'.jpg',movie:true,track
});
const trio=[
  ['split','Split Horizon','타이머','Timer','두 색의 경계를 밀어 시간을 정합니다.','Drag the boundary to set the time.','0:18'],
  ['aperture','Aperture','계산기','Calculator','등호를 누르면 결과 창이 열립니다.','Press equals to open the result window.','0:12'],
  ['counterpoise','Counterpoise','시계','Clock','자정에 시와 분이 반대로 움직입니다.','At midnight, hours and minutes move apart.','0:10']
];
portfolio.tools={
  title:'iPhone Utilities',platform:'iPhone · iPad',stage:['앱 세 편','Three apps'],
  tagline:['숫자를 움직이는 세 가지 방식','Three ways to put numbers in motion'],
  description:['시간을 정하는 손짓, 답이 나오는 순간, 날짜가 바뀌는 자정을 각각 하나의 동작으로 설계했습니다. Split Horizon, Aperture, Counterpoise는 같은 서체와 색을 쓰는 세 개의 독립 앱입니다.',
    'Setting a timer, finding an answer and crossing midnight each have a gesture of their own. Split Horizon, Aperture and Counterpoise are separate apps that share a palette and typeface.'],
  credit:['시뮬레이터 실행 영상입니다. 시계는 자정 직전으로 맞췄습니다.','Simulator recordings with the clock set just before midnight.'],
  media:[reel('pocket/trio','세 앱의 움직임','Three apps in motion','0:18','pocket/trio.png'),
    ...trio.map(([file,title,ko,en,,,time])=>reel('pocket/'+file,title+' · '+ko,title+' · '+en,time,'pocket/'+file+'.png',false)),
    reel('pocket/ipad','iPad · 가로 전환','iPad · Rotation','0:19'),reel('pocket/duo','Duo · 접힘과 회전','Duo · Fold and rotate','0:30')]
};
const issue9='assets/issue9/';
portfolio.pitch.labels=[
  ['무음 진동 타이머','Silent haptic timer'],['남은 시간','Time left'],['화면 표시','Display modes'],
  ['테마 선택','Choose a theme'],['구간별 진동','Haptic cues'],['크리스마스 리본','Christmas Ribbon']
];
portfolio.jul.labels=[['여러 문서 열기','Document tabs'],['목차로 이동','Outline'],['원문 편집','Source editor'],['일정표','Tables'],['체크리스트','Checklists']];
portfolio.air.labels=[['목표 시간','Target time'],['시간 누적','Airtime'],['스테이지 완료','Stage complete']];
portfolio.talkie.labels=[['전화 걸기','Start a call'],['통화 화면','Call controls'],['긴급 연락','Emergency contacts'],['시나리오','Scenarios'],['사용 안내','Instructions']];
portfolio.saber.labels=[['조작 안내','Controls'],['빨간 손잡이','Red saber'],['초록 손잡이','Green saber']];

// One slide per step in the 2027 app. The four bars use its own 88 BPM synthesizer.
const lesson=[
  ['intro.jpg','original','네 화음 듣기','Hear four chords','선이 높을수록 높은 음입니다. 네 화음이 지나가는 동안 다섯 선을 따라가 보세요.','Higher lines mean higher notes. Follow the five lines through four chords.'],
  ['voice.jpg','original','한 음 따라가기','Follow a voice','앱에서 건반 아래 음을 누르면 한 줄만 밝아집니다. 다른 네 음이 움직일 때 이 선은 어디로 갈까요?','Select a note below the keys in the app. Its line stays bright as the other voices move.'],
  ['bass.jpg','bass','베이스 바꾸기','Change the bass','세 번째 D13을 A♭7으로 바꿨습니다. 가장 낮은 음이 A, A♭, G로 반음씩 내려갑니다.','Swap D13 for A♭7. The bass walks down two half steps from A through A♭ to G.'],
  ['octave.jpg','octave','한 옥타브 위로','Move one octave','세 번째 화음의 음 하나를 한 옥타브 올리면 마지막 화음의 높은 F♯이 한 마디 먼저 들립니다.','Lift one note of the third chord an octave. The high F♯ of the last chord arrives a bar early.'],
  ['write.jpg','write','내가 고른 마지막 마디','Write the ending','추천 화음 여섯 개 중 하나를 골라 Add로 넣습니다. 여기서는 처음의 Em9으로 돌아옵니다.','Pick one of six suggestions and tap Add. This version returns to the opening Em9.'],
  ['home.png','home','집으로 돌아오는 끝','Home','D7에서 G로 돌아가면 한 문장이 끝난 듯합니다. 다음 예시와 끝 두 마디를 비교해 보세요.','D7 resolves to G like a full stop. Compare the last two bars with Open.'],
  ['open.png','open','열린 끝','Open','이번엔 C에서 D로 끝납니다. 같은 두 마디로 시작했지만 다음 화음을 더 듣고 싶어집니다.','The same opening pair leads to C and D. Listen for the pull toward another chord.']
];
portfolio.chord={
  title:'ChordFlow',platform:'iPhone · iPad',stage:['2027 에디션','2027 edition'],
  tagline:['한 음을 바꾸면 곡의 끝이 달라질까?','Can one note change the ending?'],
  description:['처음 네 화음을 듣고, 다섯 성부 중 하나를 골라 따라갑니다. 베이스와 옥타브를 바꿔 비교한 뒤 마지막 마디를 직접 씁니다. 완성한 곡은 편집기에서 이어 쓸 수 있습니다.','Hear four chords and follow one of five voices. Change the bass, move a note up an octave, then write the last bar and open your piece in the editor.'],
  media:[...lesson.map(([file,a,k,e,ko,en])=>({...still(issue9+'chord/'+file,k,e,false),audio:issue9+'chord/'+a+'.wav',note:[ko,en]})),
    still(issue9+'chord/editor.png','코드 편집기','Editor',false),still(issue9+'chord/listen.png','성부 듣기','Listen to voices',false)]
};
portfolio.stillroom={
  title:'Stillroom',platform:'iPhone',site:regionalSite('stillroom'),stage:['카메라','Camera'],
  tagline:['28, 35, 50mm로 다시 보는 일상','Three views of the everyday'],
  description:['한 걸음 다가가는 대신 렌즈를 바꿔 보세요. 세 가지 화각으로 구도를 잡고, 노출을 조절해 빛과 그림자의 경계를 찾습니다. 진한 흑백과 두 가지 컬러 룩으로 촬영할 수 있습니다.',
    'Switch between three focal lengths, then adjust exposure to find the edge between light and shade. Shoot in deep black and white or choose one of two color looks.'],
  credit:['시뮬레이터에서 정물 샘플로 촬영한 화면입니다.','Simulator captures using a sample still life.'],
  media:[['camera','구도','Frame'],['ev','노출','Exposure'],['recent','한 장 보기','Review'],['grid','최근 사진','Recents']].map(([n,k,e])=>still('pocket/stillroom-'+n+'.jpg',k,e,false))
};
portfolio.burgerlog={
  title:'BurgerLog',platform:'iPhone',stage:['공동 가계부','Shared budget'],
  tagline:['이번 달, 오늘 쓸 수 있는 돈','What can we spend today?'],
  description:['이달 예산에서 남은 금액과 하루에 쓸 수 있는 돈을 확인합니다. 주간 막대를 누르면 그날의 지출이, 식비를 열면 한 끼씩 쓴 금액이 보입니다.','See the remaining budget and your daily limit. Pick a bar to see spending by day, or open Food for a meal-by-meal breakdown.'],
  credit:['예시 거래를 넣어 시뮬레이터에서 촬영한 앱 화면입니다.','Simulator captures of the app with sample transactions.'],
  media:[['month','월간 예산','Monthly budget'],['week','요일별 지출','Weekly spending'],['detail','식비 상세','Food details'],['edit','기록 수정','Edit an entry']].map(([n,k,e])=>still(issue9+'burger/'+n+'.png',k,e,false))
};
portfolio.c3={
  title:'Hambukstacks',display:['햄북스딱스','Hambukstacks'],platform:'visionOS',stage:['아카데미 C3','Academy C3'],
  team:['Hazel','Shayne','Zoe','Hunchi','Mokryun'],
  tagline:['햄버거 한 층에 메모 한 장','One note per layer'],
  description:['책상에 햄버거를 놓고 재료마다 메모를 씁니다. 다시 볼 한 장은 꺼내서 눈높이의 벽에 붙여 두세요.',
    'Place a burger on your desk and write a note on each ingredient. Pull out the one you need and pin it to the wall at eye level.'],
  credit:['메모 저장과 효과음 재생을 구현하고 홍보 영상의 연출과 음악을 맡았습니다.','Our contribution included note storage, sound playback, film direction and music.'],
  media:[reel('c3/demo','공간 메모 시연','Spatial demo','0:22','c3/burger.jpg'),...['burger','write','pin','stack'].map((n,i)=>still('c3/'+n+'.jpg',['책상 위의 햄버거','메모 쓰기','벽에 붙이기','메모 쌓기'][i],['Place','Write','Pin','Stack'][i]))]
};
const forms=[['gorge','협곡','Gorge'],['weave','직조','Weave'],['iris','홍채','Iris'],['fault','단층','Fault'],['tension','장력','Tension']];
portfolio.form={
  title:'FormLab',platform:'Mac',version:'0.15',stage:['음악 시각화','Music visualization'],
  tagline:['소리가 바뀌는 순간, 시선은 어디로 갈까?','When the lead changes, where does your eye go?'],
  description:['기타와 드럼이 주고받는 짧은 리듬을 다섯 조형으로 들어 보세요. 같은 연주를 두고 선과 면이 어떻게 반응하는지 비교할 수 있습니다.','Listen to a short exchange between guitar and drums. Five forms respond to the very same performance.'],
  media:[reel('form/glass-relay','Glass Relay · 전곡','Glass Relay · Full track','2:27'),
    ...forms.map(([file,k,e])=>reel(issue9+'form/'+file,'Funk · '+k,'Funk · '+e,'0:08')),
    still('form/app.jpg','협곡과 연출 악보','Gorge and the motion score'),
    ...forms.map(([file,k,e])=>reel('form/'+file,'교창 · '+k,'Antiphon · '+e,'0:27'))]
};
portfolio.audio.extra=[still('lab/delay2.png','Delay 02S · 시차','Delay 02S'),still('lab/synth1.png','Synth 01 · 이음','Synth 01')];
portfolio.design={
  title:'Character design systems',display:['캐릭터 디자인 시스템 연구','Character design systems'],
  platform:'Web · Print',stage:['디자인 연구','Design studies'],
  description:['브랜드의 성격이 색, 글자, 버튼에 어떻게 담기는지 연구합니다. 우편 서비스와 자동차의 시각 언어를 재구성하고, 세 시대의 Apple 인터페이스를 비교했습니다.','How do color, typography and controls give a brand its character? These studies explore postal services, automotive design and three eras of Apple interfaces.'],
  credit:['독립적으로 진행한 디자인 연구입니다.','Independent design studies.'],
  media:[...[
    ['la-poste','La Poste · 색상 체계','La Poste · Palette'],['html-la-poste-system','발송과 조회','Postal services'],
    ['90s-bmw','BMW · 1990년대','BMW · 1990s'],['html-90s-bmw-system','기술 문서','Technical typography'],
    ['launch','1M Electric · 웹','1M Electric · Web'],['html-bmw-pamphlet','1M Electric · 인쇄','1M Electric · Print'],
    ['apple-2000s','2000년대 · Aqua','2000s · Aqua'],['apple-style-2','2010년대 · iOS','2010s · iOS'],['apple-style-1','2020년대 · HIG','2020s · HIG']
  ].map(([file,k,e])=>still(issue9+'design/'+file+'.png',k,e)),
    still('assets/apps/notes/gyeol.png','결','Gyeol'),still('assets/apps/notes/mid-century.png','미드센추리','Mid-Century'),
    still('lab/rams.png','비례와 격자','Proportion and grids'),still('lab/pixel.png','픽셀 아트','Pixel art')]
};
const builders=[
  ['maryam','마리암','Maryam','석공','Mason','계단을 여러 단씩 잇습니다.','Lays several steps at once.'],
  ['rafi','라피','Rafi','연 수선공','Kite mender','작업장까지 줄을 잇습니다.','Rigging lines connect the tower to the yard.'],
  ['nadir','나디르','Nadir','측량공','Surveyor','굽은 계단에 레일을 깝니다.','Fits rails along curved stairs.'],
  ['layla','라일라','Layla','윈치 정비공','Winch mechanic','두레박을 올리고 크레인을 세웁니다.','Raises the bucket and builds cranes.'],
  ['jafar','자파르','Jafar','판재 목수','Carpenter','판재로 자재 슬라이드를 놓습니다.','Builds chutes to move supplies.'],
  ['aram','아람','Aram','성직자','Cleric','기도로 동료를 축복합니다.','Brings the crew together in prayer.']
];
portfolio.sky.media=[
  reel('sky/trailer-180','플레이 트레일러','Gameplay trailer','3:00','sky/trailer-180-poster.jpg',true,'sky/trailer-180'),
  reel('assets/editorial/gameplay','계단을 짓는 법','Building a staircase','0:25','apps/gameplay.jpg',true,'assets/editorial/gameplay'),
  reel('sky/lift-your-eyes','고개를 들어','Lift Your Eyes','0:40','sky/lift-your-eyes-poster.jpg',true,'sky/lift-your-eyes'),
  reel('assets/editorial/skyward','항구의 작은 지휘자','The Little Conductor','2:08','apps/skyward.jpg'),
  reel('sky/Relay','여섯 명, 하나의 탑','Six Builders, One Tower','2:08','apps/Relay.jpg'),
  reel('sky/Undertow','하늘을 헤엄치는 것들','Swimming the Sky','2:04','apps/Undertow.jpg'),
  still('assets/editorial/lighthouse-harbor.jpg','등대 선착장','Lighthouse Harbor'),still('sky/red-canyon.jpg','붉은 협곡','Red Canyon'),
  still('sky/glacier-valley.jpg','빙하 골짜기','Glacier Valley'),still('sky/workyard.jpg','작업장','Workyard'),still('assets/editorial/tower.jpg','나선 계단','Spiral stairs'),
  ...builders.map(([n,k,e,r,s,ko,en])=>({...still((n==='maryam'?'assets/editorial/':'sky/')+n+'.png',k+' · '+r,e+' · '+s,false),note:[ko,en]}))
];
portfolio.sky.credit=['홍보 영상에는 촬영을 위해 연출한 장면이 포함됩니다.','The promotional films include scenes staged for the camera.'];
portfolio.burning={
  title:'Burning Academy',platform:'iPhone',stage:['덱빌딩 로그라이크','Deckbuilding roguelike'],
  tagline:['스파게티 코드부터 졸업 발표까지','From spaghetti code to graduation'],
  description:['집중력을 써서 카드를 내고, 전투가 끝나면 새 카드로 덱을 다듬습니다. 열정이 바닥나면 이번 도전은 끝나지만 모아 둔 인사이트는 다음 학기에 남습니다.',
    'Spend focus to play a card and build your deck with the spoils of battle. Run out of passion and the semester ends. The insight you earned carries over to the next one.'],
  media:[still('assets/apps/notes/academy.png','입학','Admission',false),still('apps/battle.png','전투','Battle',false),still('apps/reward-large.png','보상','Rewards',false),still('apps/deck-large.png','덱','Deck',false)]
};
const arcade=[
  {id:'Octopus',name:['문어 이삿날','Moving Day'],type:['협동 운반','Co-op'],desc:['문어 뽀글이의 수조를 기울이지 않고 옮겨 보세요.','Carry a little octopus across the pier without spilling the water.']},
  {id:'EightBars',name:['여덟 마디의 도둑','Eight Bars'],type:['음악 잠입','Music & stealth'],desc:['도시의 소리로 여덟 마디를 만들고 박자에 맞춰 잠입합니다.','Arrange eight bars of city sounds and sneak in on the beat.']},
  {id:'Recall',name:['회수','Recall'],type:['액션','Action'],desc:['단검 여섯 자루를 벽에 꽂고, 적이 모일 때 한 번에 거두세요.','Throw six daggers into the wall and call them back through your enemies.']},
  {id:'Messenger',name:['전령','Messenger'],type:['전술','Tactics'],desc:['전령에게 명령을 실어 보내 두 관문을 90초 동안 지키세요.','Send orders by courier to hold two gates for 90 seconds.']},
  {id:'Theatre',name:['비가 그친 극장','After the Rain'],type:['탐험','Exploration'],desc:['객석 사이로 물을 옮기며 바닥에 비친 장면을 모읍니다.','Carry water between the seats to uncover scenes reflected on the floor.']}
];
