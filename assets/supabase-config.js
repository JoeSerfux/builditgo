// ===== buildIt settings: change things here =====
// Everything in this file is PUBLIC (anyone can read it). Never put a secret or "service_role" key here.
window.BUILDIT_CONFIG = {
  // Supabase dashboard -> Project Settings -> API (same project as the Sales Tracker)
  SUPABASE_URL: 'https://ftyoiwacayjohlyclgyb.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_-p8sI5uXvO4OKmMLjvpAPQ_Afqp4caG',

  // Who sees the admin pages (the database rules must protect the data too)
  ADMIN_EMAIL: 'youssefashraff60@gmail.com',

  // Checkout: deposit percent, and where customers send it
  DEPOSIT: 50,
  PAY: {
    'Mobile wallet': { to: '01010569441', name: 'Ashraf Samir' },
    InstaPay: { to: '01010569441', name: 'Youssef Ashraf Samir' },
  },
  // Contact channels shown on the site. Fill in the ones you use; empty ones stay hidden.
  // whatsapp: number with country code, e.g. '201001234567'. telegram: username without @. discord: invite link.
  CONTACT: { whatsapp: '201010569441', telegram: '', discord: 'https://discord.gg/QExWQGc7kx' },

  // Dollar to Egyptian pound rate. 0 = show dollars only.
  EGP_RATE: 0,
};
