import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://zskgiizuuruxvrjblbwv.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpza2dpaXp1dXJ1eHZyamJsYnd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5ODgzMDAsImV4cCI6MjA3OTU2NDMwMH0.VnMltBJ-HyOHn8_3nHDwK9Z4TeJz9ZoDlWEoMsm8M_o"

export const supabase = createClient(supabaseUrl, supabaseKey)
