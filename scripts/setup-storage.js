const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:')
  if (!supabaseUrl) console.error('  - NEXT_PUBLIC_SUPABASE_URL')
  if (!supabaseServiceKey) console.error('  - SUPABASE_SERVICE_ROLE_KEY')
  console.error('\n💡 Make sure your .env.local file is properly configured.')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function setupStorage() {
  console.log('🚀 Setting up Supabase Storage for resumes...\n')

  try {
    // Check if the resumes bucket already exists
    console.log('📋 Checking existing buckets...')
    const { data: buckets, error: listError } = await supabase.storage.listBuckets()
    
    if (listError) {
      console.error('❌ Error listing buckets:', listError.message)
      process.exit(1)
    }

    const resumesBucket = buckets?.find(bucket => bucket.name === 'resumes')
    
    if (resumesBucket) {
      console.log('✅ "resumes" bucket already exists!')
      console.log(`   Created: ${resumesBucket.created_at}`)
      console.log(`   Public: ${resumesBucket.public}`)
    } else {
      // Create the resumes bucket
      console.log('📦 Creating "resumes" bucket...')
      const { data: newBucket, error: createError } = await supabase.storage.createBucket('resumes', {
        public: false, // Set to false for security - files should be accessed via signed URLs
        fileSizeLimit: 5242880, // 5MB limit
        allowedMimeTypes: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]
      })

      if (createError) {
        console.error('❌ Error creating bucket:', createError.message)
        process.exit(1)
      }

      console.log('✅ "resumes" bucket created successfully!')
    }

    // Set up RLS (Row Level Security) policies for the bucket
    console.log('\n🔒 Setting up storage policies...')
    
    // Note: Storage policies need to be set up via the Supabase Dashboard or SQL
    // This script creates the bucket, but policies should be configured manually
    console.log('⚠️  Important: Configure the following storage policies in your Supabase Dashboard:')
    console.log('   1. Allow authenticated users to upload to their own folder')
    console.log('   2. Allow service role to access all files (for admin functionality)')
    console.log('   3. Policy examples:')
    console.log('      - Upload: auth.uid()::text = (storage.foldername(name))[1]')
    console.log('      - Read: auth.role() = \'service_role\' OR auth.uid()::text = (storage.foldername(name))[1]')

    console.log('\n✨ Storage setup completed!')
    console.log('🎯 Your resume preview should now work correctly.')
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message)
    process.exit(1)
  }
}

// Run the setup
setupStorage()