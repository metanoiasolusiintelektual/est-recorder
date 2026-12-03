function hashPassword_(password, salt) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + String(password),
    Utilities.Charset.UTF_8
  );
  return bytes.map(b => ('0' + ((b + 256) % 256).toString(16)).slice(-2)).join('');
}

function createAdmin(username, password, displayName) {
  return createUser_(username,password,displayName || 'Administrator','ADMIN');
}

function adminCreateParticipant(token, username, password, displayName) {
  const session = requireSession_(token);
  if (session.role !== 'ADMIN') throw new Error('Akses administrator diperlukan.');
  return createUser_(username,password,displayName,'STUDENT');
}

function createUser_(username,password,displayName,role) {
  username = String(username || '').trim().toLowerCase();
  password = String(password || '');
  if (!/^[a-z0-9._-]{4,30}$/.test(username)) throw new Error('Username 4–30 karakter: huruf kecil, angka, titik, _ atau -.');
  if (password.length < 10) throw new Error('Password minimal 10 karakter.');
  if (rows_('Users').some(u => String(u.username) === username)) throw new Error('Username sudah digunakan.');
  const salt = Utilities.getUuid().replace(/-/g,'');
  const userId = Utilities.getUuid();
  appendRow_('Users',{
    userId,username,passwordHash:hashPassword_(password,salt),salt,
    displayName:String(displayName || username),role,active:true,createdAt:new Date()
  });
  return {ok:true,userId,username};
}

function login(username,password) {
  username = String(username || '').trim().toLowerCase();
  const user = rows_('Users').find(u => String(u.username) === username && String(u.active) !== 'false');
  if (!user || hashPassword_(password,user.salt) !== user.passwordHash) {
    throw new Error('Username atau password tidak sesuai.');
  }
  const token = Utilities.getUuid() + Utilities.getUuid();
  const session = {
    userId:user.userId,username:user.username,displayName:user.displayName,role:user.role
  };
  CacheService.getScriptCache().put('sess_'+token,JSON.stringify(session),APP.SESSION_HOURS*3600);
  return {ok:true,token,user:{username:user.username,displayName:user.displayName,role:user.role}};
}

function logout(token) {
  if (token) CacheService.getScriptCache().remove('sess_'+token);
  return {ok:true};
}

function requireSession_(token) {
  if (!token) throw new Error('Sesi berakhir. Silakan login kembali.');
  const raw = CacheService.getScriptCache().get('sess_'+token);
  if (!raw) throw new Error('Sesi berakhir. Silakan login kembali.');
  return JSON.parse(raw);
}

function getCurrentUser(token) {
  return requireSession_(token);
}
