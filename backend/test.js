// Test script for the Carbon Credit Backend API
// Run this after starting the server with: node test.js

const BASE_URL = 'http://localhost:5000';

async function testAPI() {
    console.log('🧪 Testing Carbon Credit Backend API\n');

    try {
        // 1. Health Check
        console.log('1️⃣ Testing Health Check...');
        const health = await fetch(`${BASE_URL}/api/health`);
        const healthData = await health.json();
        console.log('✅ Health:', healthData.message);
        console.log('');

        // 2. Register Project
        console.log('2️⃣ Registering a test project...');
        const projectRes = await fetch(`${BASE_URL}/api/register/project`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectName: 'Amazon Reforestation 2024',
                co2Reduction: 100.5,
                ownerAddress: '0x1234567890abcdef'
            })
        });
        const projectData = await projectRes.json();
        console.log('✅ Project registered:', projectData);
        const projectId = projectData.data.id;
        console.log('');

        // 3. Register Auditor
        console.log('3️⃣ Registering a test auditor...');
        const auditorRes = await fetch(`${BASE_URL}/api/register/auditor`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                auditorAddress: '0xabcdef1234567890'
            })
        });
        const auditorData = await auditorRes.json();
        console.log('✅ Auditor registered:', auditorData);
        console.log('');

        // 4. Submit Claim
        console.log('4️⃣ Submitting a CO2 reduction claim...');
        const claimRes = await fetch(`${BASE_URL}/api/claim`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId: projectId,
                co2Reductions: 25.5,
                startOfPeriod: Date.now() - 30 * 24 * 60 * 60 * 1000, // 30 days ago
                endOfPeriod: Date.now(),
                referenceDocument: 'QmXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
                claimerAddress: '0x1234567890abcdef'
            })
        });
        const claimData = await claimRes.json();
        console.log('✅ Claim submitted:', claimData);
        const claimId = claimData.data.id;
        console.log('');

        // 5. Get Pending Claims
        console.log('5️⃣ Fetching pending claims...');
        const pendingRes = await fetch(`${BASE_URL}/api/claims/pending`);
        const pendingData = await pendingRes.json();
        console.log('✅ Pending claims:', pendingData.data.length);
        console.log('');

        // 6. Audit Claim
        console.log('6️⃣ Auditing the claim...');
        const auditRes = await fetch(`${BASE_URL}/api/audit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                claimId: claimId,
                auditorAddress: '0xabcdef1234567890',
                auditedReportHash: 'QmYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY'
            })
        });
        const auditData = await auditRes.json();
        console.log('✅ Audit completed:', auditData);
        console.log('');

        // 7. Get All Projects
        console.log('7️⃣ Fetching all projects...');
        const projectsRes = await fetch(`${BASE_URL}/api/projects`);
        const projectsData = await projectsRes.json();
        console.log('✅ Total projects:', projectsData.data.length);
        console.log('');

        // 8. Get All Audits
        console.log('8️⃣ Fetching all audits...');
        const auditsRes = await fetch(`${BASE_URL}/api/audits`);
        const auditsData = await auditsRes.json();
        console.log('✅ Total audits:', auditsData.data.length);
        console.log('');

        // 9. Verify Blockchain Integrity
        console.log('9️⃣ Verifying blockchain integrity...');
        const tables = ['projects', 'auditors', 'claims', 'audits'];
        for (const table of tables) {
            const verifyRes = await fetch(`${BASE_URL}/api/verify/${table}`);
            const verifyData = await verifyRes.json();
            console.log(`   ${table}: ${verifyData.isValid ? '✅' : '❌'} ${verifyData.message}`);
        }
        console.log('');

        // 10. Check Auditor Status
        console.log('🔟 Checking auditor status...');
        const checkRes = await fetch(`${BASE_URL}/api/auditors/check/0xabcdef1234567890`);
        const checkData = await checkRes.json();
        console.log('✅ Is auditor:', checkData.isAuditor);
        console.log('');

        console.log('🎉 All tests completed successfully!\n');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Run tests
testAPI();
