const SHEETS = {
  Users: ['userId','username','passwordHash','salt','displayName','role','active','createdAt'],
  Categories: ['categoryId','name','priority','sortOrder'],
  Questions: ['questionId','categoryId','question','modelAnswer','pronunciationGuide','answerAnalysis','keyIdeas','sortOrder','active'],
  PracticeProgress: ['progressId','userId','questionId','status','updatedAt'],
  Simulation: ['simulationId','userId','startedAt','completedAt','status','totalScore','languageScore','logicScore','result'],
  Recordings: ['recordingId','simulationId','userId','questionId','driveFileId','fileName','mimeType','sizeBytes','transcript','createdAt'],
  Assessment: ['assessmentId','simulationId','userId','questionId','languageScore','logicScore','semanticAccuracy','feedback','strengths','improvements','createdAt'],
  Settings: ['key','value']
};

function initializeDatabase_() {
  const props = PropertiesService.getScriptProperties();
  let ssId = props.getProperty('EST_SPREADSHEET_ID');
  let ss = ssId ? SpreadsheetApp.openById(ssId) : SpreadsheetApp.create('EST Database');
  props.setProperty('EST_SPREADSHEET_ID', ss.getId());

  Object.keys(SHEETS).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    const headers = SHEETS[name];
    if (sh.getLastRow() === 0) {
      sh.getRange(1,1,1,headers.length).setValues([headers]);
      sh.setFrozenRows(1);
    }
  });

  seedCategories_();
  seedQuestions_();
  return {ok:true, spreadsheetId:ss.getId(), spreadsheetUrl:ss.getUrl()};
}

function db_() {
  const id = PropertiesService.getScriptProperties().getProperty('EST_SPREADSHEET_ID');
  if (!id) throw new Error('Database belum diinisialisasi. Jalankan setupEst().');
  return SpreadsheetApp.openById(id);
}

function rows_(sheetName) {
  const sh = db_().getSheetByName(sheetName);
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0];
  return values.slice(1).filter(r => r.some(v => v !== '')).map(r => {
    const o = {};
    headers.forEach((h,i) => o[h] = r[i]);
    return o;
  });
}

function appendRow_(sheetName, obj) {
  const sh = db_().getSheetByName(sheetName);
  const headers = SHEETS[sheetName];
  sh.appendRow(headers.map(h => obj[h] === undefined ? '' : obj[h]));
}

function updateById_(sheetName, idHeader, id, updates) {
  const sh = db_().getSheetByName(sheetName);
  const values = sh.getDataRange().getValues();
  const headers = values[0];
  const idCol = headers.indexOf(idHeader);
  if (idCol < 0) throw new Error('Kolom ID tidak ditemukan.');
  for (let r=1; r<values.length; r++) {
    if (String(values[r][idCol]) === String(id)) {
      Object.keys(updates).forEach(k => {
        const c = headers.indexOf(k);
        if (c >= 0) sh.getRange(r+1,c+1).setValue(updates[k]);
      });
      return true;
    }
  }
  return false;
}

function seedCategories_() {
  if (rows_('Categories').length) return;
  const data = [
    ['C1','Personal Introduction','HIGH',1],
    ['C2','Family and Daily Life','NORMAL',2],
    ['C3','Academic Interests','NORMAL',3],
    ['C4','School Motivation','HIGH',4],
    ['C5','Leadership and Teamwork','NORMAL',5],
    ['C6','Technology and Environment','NORMAL',6],
    ['C7','Critical Thinking','HIGH',7],
    ['C8','Future Goals','NORMAL',8]
  ];
  data.forEach(x => appendRow_('Categories',{categoryId:x[0],name:x[1],priority:x[2],sortOrder:x[3]}));
}

function seedQuestions_() {
  if (rows_('Questions').length) return;
  const q = [
    ['Q001','C1','What makes you different from other students?',"I think what makes me different is not that I am better than other students, but that I have my own way of learning and improving. I do not see mistakes as something embarrassing. Instead, I see them as feedback that helps me grow. I also try to listen carefully to different opinions because I believe intelligence is not only about having answers, but also about being willing to learn from others.",'I think what makes me different / is not that I am better than other students / but that I have my own way of learning and improving.','Shows self-awareness, growth mindset, humility, and openness to feedback.','Self-awareness; learning from mistakes; listening to others',1],
    ['Q002','C2','How do you manage your time between studying and other activities?',"I manage my time by deciding what matters most, rather than simply trying to do everything at once. I usually divide my day into study time, personal activities, and rest. If I have an important assignment, I complete it before spending time on entertainment. However, I also understand that resting is important because a tired mind cannot learn effectively. For me, good time management is not about having a busy schedule, but about using my time with purpose.",'I manage my time by deciding what matters most / rather than simply trying to do everything at once.','Prioritization, planning, balance, and purposeful time use.','Priorities; planning; rest; purposeful schedule',2],
    ['Q003','C3','Why do you enjoy studying science?',"I enjoy studying science because it teaches me to question things instead of accepting everything immediately. When I learn about a scientific concept, I want to understand not only what happens, but also why it happens. For example, when I see plants growing toward sunlight, I become curious about the biological process behind it. Science encourages me to observe, investigate, and find evidence before making conclusions. I think this way of thinking is useful not only in school, but also in everyday life.",'I enjoy studying science / because it teaches me to question things / instead of accepting everything immediately.','Scientific curiosity, observation, evidence, and inquiry.','Curiosity; observation; investigation; evidence',3],
    ['Q004','C4','Why do you want to study at SMA Pradita Dirgantara?',"I want to study at SMA Pradita Dirgantara because I am looking for an environment that challenges me to become better, not just academically, but also as a person. I believe education should prepare students to face real problems, work with different people, and make responsible decisions. I am especially interested in developing my scientific thinking, leadership, and international communication skills. I do not expect this school to make my journey easy. Instead, I hope it will teach me how to face challenges with discipline, curiosity, and integrity.",'I want to study at SMA Pradita Dirgantara / because I am looking for an environment that challenges me to become better.','Specific motivation, self-development, readiness for challenge, and character.','Academic growth; leadership; communication; discipline; integrity',4],
    ['Q005','C5','What would you do if your teammate did not cooperate?',"First, I would try to understand why my teammate was not cooperating. Perhaps they are facing a personal problem, feeling confused, or simply do not understand their responsibility. I would talk to them privately instead of blaming them in front of the group. Then, I would clarify our common goal and divide the tasks based on everyone's abilities. If the problem continued, I would ask our teacher for guidance. I believe leadership is not about controlling people, but about helping everyone contribute to a shared purpose.",'First, I would try to understand why my teammate was not cooperating. / I would talk to them privately instead of blaming them.','Empathy, communication, problem-solving, delegation, and appropriate escalation.','Understand cause; private conversation; shared goal; task allocation',5],
    ['Q006','C6','What is your opinion about artificial intelligence?',"I believe artificial intelligence is a powerful tool, but it should not replace human judgment. AI can help students understand difficult topics, explore new ideas, and work more efficiently. However, if students depend on AI for every answer, they may stop developing their own critical thinking skills. For example, using AI to explain a mathematics problem can be helpful, but copying the solution without understanding it is not real learning. In my opinion, the best way to use AI is to let it support our thinking, not do all the thinking for us.",'I believe artificial intelligence is a powerful tool / but it should not replace human judgment.','Balanced view, benefits, risks, concrete example, and responsible use.','Benefits; overdependence; critical thinking; responsible use',6],
    ['Q007','C7','Is academic achievement more important than character?',"I do not think academic achievement and character should compete with each other. They serve different but equally important purposes. Academic achievement shows what we know, while character shows how we use what we know. Imagine a brilliant student who has excellent knowledge but refuses to be honest or respect others. Their intelligence may help them succeed individually, but it may not make them a good person or a responsible leader. I believe true success happens when knowledge is guided by strong character.",'I do not think academic achievement and character should compete with each other. / They serve different but equally important purposes.','Balanced argument, distinction between knowledge and its responsible use, illustrative example.','Knowledge; character; integrity; responsible leadership',7],
    ['Q008','C8','How can you contribute to Indonesia in the future?',"I want to contribute to Indonesia by using my knowledge and abilities to solve problems that affect people's daily lives. I understand that I cannot change the entire country by myself, but I can start by becoming responsible in my own community. For example, if I become a scientist, I would like to develop practical solutions in education, health, or environmental protection. I believe loving our country is not only about saying we are proud of it, but also about doing something useful for its people.",'I want to contribute to Indonesia / by using my knowledge and abilities to solve problems that affect people’s daily lives.','Realistic ambition, community-level action, practical contribution, and civic responsibility.','Knowledge; community; practical solutions; public benefit',8]
  ];
  q.forEach(x => appendRow_('Questions',{
    questionId:x[0],categoryId:x[1],question:x[2],modelAnswer:x[3],
    pronunciationGuide:x[4],answerAnalysis:x[5],keyIdeas:x[6],sortOrder:x[7],active:true
  }));
}

function getCategories_() {
  return rows_('Categories').sort((a,b)=>Number(a.sortOrder)-Number(b.sortOrder));
}
