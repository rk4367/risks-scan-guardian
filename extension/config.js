(function() {
  'use strict';
  
  const SUPABASE_URL = 'https://gxxgibwobdmlylnhxhpd.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd4eGdpYndvYmRtbHlsbmh4aHBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgzMjk0OTAsImV4cCI6MjA4MzkwNTQ5MH0.Sf4NCq9L-MOeCslIs_rRYzBdEWw1TxvzYflKQegmPzE';
  const APP_URL = 'http://localhost:8080';

  if (typeof window !== 'undefined') {
    window.RISKSCAN_CONFIG = {
      SUPABASE_URL,
      SUPABASE_ANON_KEY,
      APP_URL
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      SUPABASE_URL,
      SUPABASE_ANON_KEY,
      APP_URL
    };
  }
})();
