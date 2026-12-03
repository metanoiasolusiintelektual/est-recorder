function getPracticeData(token) {
  const user = requireSession_(token);
  const cats = getCategories_();
  const questions = rows_('Questions').filter(q => String(q.active) !== 'false');
  const progress = rows_('PracticeProgress').filter(p => p.userId === user.userId);
  return {categories:cats,questions,progress};
}

function savePracticeProgress(token, questionId, status) {
  const user = requireSession_(token);
  const all = rows_('PracticeProgress');
  const found = all.find(p => p.userId === user.userId && p.questionId === questionId);
  if (found) updateById_('PracticeProgress','progressId',found.progressId,{status,updatedAt:new Date()});
  else appendRow_('PracticeProgress',{progressId:Utilities.getUuid(),userId:user.userId,questionId,status,updatedAt:new Date()});
  return {ok:true};
}

function startSimulation(token) {
  const user = requireSession_(token);
  const id = Utilities.getUuid();
  appendRow_('Simulation',{simulationId:id,userId:user.userId,startedAt:new Date(),completedAt:'',status:'IN_PROGRESS',totalScore:'',languageScore:'',logicScore:'',result:''});
  return {simulationId:id,questions:rows_('Questions').filter(q=>String(q.active)!=='false').map(q=>({
    questionId:q.questionId,categoryId:q.categoryId,question:q.question
  }))};
}

function getDashboard(token) {
  const user = requireSession_(token);
  const sims = rows_('Simulation').filter(s=>s.userId===user.userId).sort((a,b)=>new Date(b.startedAt)-new Date(a.startedAt));
  const progress = rows_('PracticeProgress').filter(p=>p.userId===user.userId);
  return {user,simulations:sims,practiceCompleted:progress.filter(p=>p.status==='COMPLETED').length};
}

function completeSimulation(token, simulationId) {
  const user = requireSession_(token);
  const sim = rows_('Simulation').find(s=>s.simulationId===simulationId && s.userId===user.userId);
  if (!sim) throw new Error('Simulasi tidak ditemukan.');
  const assessments = rows_('Assessment').filter(a=>a.simulationId===simulationId && a.userId===user.userId);
  if (!assessments.length) throw new Error('Belum ada jawaban yang dinilai.');
  const lang = Math.round(assessments.reduce((s,a)=>s+Number(a.languageScore),0)/assessments.length);
  const logic = Math.round(assessments.reduce((s,a)=>s+Number(a.logicScore),0)/assessments.length);
  const total = lang + logic;
  const passed = total>=90 && lang>=45 && logic>=45;
  updateById_('Simulation','simulationId',simulationId,{
    completedAt:new Date(),status:'COMPLETED',totalScore:total,languageScore:lang,logicScore:logic,
    result:passed?'LULUS':'BELUM LULUS'
  });
  return {totalScore:total,languageScore:lang,logicScore:logic,result:passed?'LULUS':'BELUM LULUS'};
}
