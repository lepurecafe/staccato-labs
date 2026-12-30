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
    tagline:['움직임에 반응하는 아기와 놀기','A baby who reacts to motion'],
    description:[
      '작은 움직임에 아기의 표정과 목소리가 달라집니다. iPhone 가속도 센서가 감지한 움직임을 시간으로 기록하고, 목표에 가까워질수록 소리와 진동으로 반응합니다. 0.5초부터 10초까지 스무 개의 스테이지가 이어집니다.',
      'A baby reacts with a change of expression and a giggle. The iPhone accelerometer measures short intervals of movement, with sound and haptics responding to your progress. Twenty stages range from half a second to ten seconds.'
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
  chord: {
    title:'ChordFlow', platform:'iPhone',
    video:'clips/chord.mp4', videoLabel:['코드 선택과 추가','Building a progression'],
    tagline:['코드를 쌓고 멜로디를 비교하는 작곡 도구','Build chords and compare melodies'],
    files:['chord.jpg','guide.jpg','listen.jpg'],
    labels:[['코드 진행','Chord progression'],['멜로디','Melody'],['듣기','Listen']],
    description:[
      '같은 화음 위에서 음 하나가 바뀌면 어떤 느낌이 들까요? 코드 진행을 만들고 같은 반주 위에 두 가지 음계를 번갈아 들어 봅니다. 차이를 만드는 음은 악보와 건반에서 찾아볼 수 있습니다.',
      'How much does one note change the feel of a chord? Build a progression, then compare two scales over the same accompaniment. The score and keyboard highlight the notes that make the difference.'
    ]
  },
  form: {
    title:'FormLab', version:'0.12', platform:'Mac',
    tagline:['음악의 박자에 반응하는 3D 시각화 실험','3D motion set to the beat of a track'],
    video:'formlab.mp4', videoLabel:['실행 영상','Performance video'],
    files:['formlab.jpg'],
    labels:[['앱 화면','App interface']],
    description:[
      '박자가 들리는 순간에 형태가 움직이기 시작하면 어떨까요? 그 순간에 움직임이 끝나면 또 어떻게 느껴질까요? 음악을 재생하며 입체 형태가 펼쳐지고 멈추는 시점을 조절하는 Mac 앱입니다.',
      'Should a shape start moving on the beat, or arrive there? This Mac app lets you tune the moment a three-dimensional form opens up and settles as a track plays.'
    ],
    credit:['정지 이미지는 같은 시점의 SwiftUI 인터페이스와 Metal 렌더를 합친 자료입니다.','The still image combines the SwiftUI interface with its Metal frame at the same instant.']
  },
  tools: {
    title:'iPhone Utilities', platform:'iPhone',
    video:'clips/tools.mp4', videoLabel:['계산기 · 타이머 · 시계','Calculator · Timer · Clock'],
    tagline:['숫자를 다르게 보여 주는 계산기, 타이머, 시계','Three studies in numbers and type'],
    files:['calculator.png','timer.png','clock.png'],
    labels:['Aperture Calculator','Split Horizon','Counterpoise Clock'],
    description:[
      '숫자의 크기와 위치를 바꿔 가며 SwiftUI로 세 가지 앱을 만들었습니다. 계산기는 결과를 넓은 띠 안에 보여 줍니다. 타이머는 두 색의 경계선을 밀어 시간을 정하고, 시계는 시와 분을 대각선으로 나눠 보여 줍니다.',
      'Three SwiftUI apps explore the scale and placement of numbers. The calculator frames the result in a broad band. Drag the dividing line to set the timer. The clock puts hours and minutes on a diagonal.'
    ]
  }
};

// The public product pages are independent of this local edition.
const pages='https://lepurecafe.github.io/';
const localizedSite=dir=>[pages+dir+'/?lang=ko',pages+dir+'/?lang=en'];
const regionalSite=dir=>[pages+dir+'/',pages+dir+'/en/'];
const film=['프로모션 영상','Campaign film'];
Object.assign(portfolio.visit,{site:localizedSite('cat-break-site'),promo:'the-little-pause.mp4',poster:'film-cover.jpg'});
Object.assign(portfolio.pitch,{site:localizedSite('PitchVibe'),promo:['pitch-KO.mp4','pitch-EN.mp4']});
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
  stage:['개발 중','In development'],promo:'skyward.mp4',promoLabel:['항구의 작은 지휘자','The Little Conductor'],poster:'tower.jpg',
  gameplay:'gameplay.mp4',art:['lighthouse-harbor.jpg','tower.jpg'],labels:[['등대 선착장','Lighthouse harbor'],['나선 계단','Spiral stairs']],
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
portfolio.design={
  title:'Character design systems',display:['캐릭터 디자인 시스템 연구','Character design systems'],
  platform:'Web · Print',stage:['디자인 연구','Design study'],wide:true,
  tagline:['전통 문양부터 픽셀 아트까지, 색과 활자, 도형이 화면과 인쇄물에서 만드는 인상을 비교했습니다.','A study of color, type and shape across print and screens, from traditional motifs to pixel art.'],
  files:['notes/gyeol.png','notes/mid-century.png'],
  labels:[['결 · 오방색과 문양','Gyeol · Color and pattern'],['미드센추리 · 표지 실험','Mid-Century · Cover study']],
  description:[
    '똑같은 내용을 다른 방식으로 편집하면 어떤 성격이 드러날까요? 〈결〉에서는 오방색과 전통 문양을, 미드센추리 연구에서는 기하학적 도형과 활자의 비례를 실험했습니다. 각 스타일의 규칙을 웹 페이지, 발표 자료, 인쇄물에 적용해 비교했습니다.',
    'What gives a page its character? Gyeol draws on the five traditional Korean colors and repeating patterns. The Mid-Century study pairs geometric forms with contrasting type. We compared how these visual rules work across web pages, slides and print.'
  ]
};
const shortNotes={
  sensor:{
    title:'AirPods Max Motion',
    tagline:['고개를 끄덕이거나 돌릴 때의 각도와 속도를 iPhone에 기록하는 헤드폰 센서 실험입니다.','An iPhone experiment using headphone sensors to log the angle and speed of a nod or turn.']
  },
  stillroom:{
    title:'Stillroom',file:'stillroom.png',site:regionalSite('stillroom'),
    tagline:['짙은 흑백과 두 가지 컬러 룩을 담은 iPhone 카메라. 세 가지 가상 렌즈로 구도를 바꿔 보세요.','An iPhone camera with a rich black-and-white mode, two color looks and three virtual lenses.']
  },
  burgerlog:{
    title:'BurgerLog',file:'burgerlog.jpg',
    tagline:['지출을 함께 기록하는 가계부입니다. 남은 예산으로 월말까지 하루에 얼마씩 쓸 수 있는지 보여줍니다.','Log expenses together and see how much you can spend each day until the end of the month.']
  },
  burning:{
    title:'Burning Academy',file:'academy.png',
    tagline:['카드를 모아 스파게티 코드와 싸우는 덱빌딩 로그라이크. 최종 보스는 졸업 발표입니다.','Build a deck to beat Spaghetti Code and face the final boss, the Graduation Presentation.']
  }
};
const arcade=[
  {id:'Octopus',name:['문어 이삿날','Moving Day'],type:['협동 운반','Co-op'],desc:['문어 뽀글이의 수조를 기울이지 않고 옮겨 보세요.','Carry a little octopus across the pier without spilling the water.']},
  {id:'EightBars',name:['여덟 마디의 도둑','Eight Bars'],type:['음악 잠입','Music & stealth'],desc:['도시의 소리로 여덟 마디를 만들고 박자에 맞춰 잠입합니다.','Arrange eight bars of city sounds and sneak in on the beat.']},
  {id:'Recall',name:['회수','Recall'],type:['액션','Action'],desc:['단검 여섯 자루를 벽에 꽂고, 적이 모일 때 한 번에 거두세요.','Throw six daggers into the wall and call them back through your enemies.']},
  {id:'Messenger',name:['전령','Messenger'],type:['전술','Tactics'],desc:['전령에게 명령을 실어 보내 두 관문을 90초 동안 지키세요.','Send orders by courier to hold two gates for 90 seconds.']},
  {id:'Theatre',name:['비가 그친 극장','After the Rain'],type:['탐험','Exploration'],desc:['객석 사이로 물을 옮기며 바닥에 비친 장면을 모읍니다.','Carry water between the seats to uncover scenes reflected on the floor.']}
];
