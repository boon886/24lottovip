const fetch = require('node-fetch');

async function testCategorizedAPI() {
  try {
    console.log('🧪 ทดสอบ API /api/lottery/periods/categorized...');
    
    const apiUrl = 'http://localhost:4001/api/lottery/periods/categorized';
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    console.log('✅ API Response:');
    console.log(JSON.stringify(data, null, 2));
    
    // ตรวจสอบข้อมูล detail
    console.log('\n🔍 ตรวจสอบข้อมูล detail:');
    
    if (Array.isArray(data)) {
      data.forEach((category, categoryIndex) => {
        console.log(`\n--- Category: ${category.name} ---`);
        
        if (category.lottodialy && Array.isArray(category.lottodialy)) {
          category.lottodialy.forEach((lottery, lotteryIndex) => {
            console.log(`  Lottery ${lotteryIndex + 1}: ${lottery.lottoName}`);
            console.log(`    - _id: ${lottery._id}`);
            console.log(`    - status: ${lottery.status}`);
            console.log(`    - img: ${lottery.img}`);
            
            // ตรวจสอบข้อมูล detail
            if (lottery.detail) {
              console.log(`    ✅ มีข้อมูล detail:`);
              console.log(`      - id: ${lottery.detail.id}`);
              console.log(`      - group_name: ${lottery.detail.group_name}`);
              console.log(`      - bet_types: ${lottery.detail.bet_types ? lottery.detail.bet_types.length : 0} รายการ`);
              console.log(`      - rates: ${lottery.detail.rates ? lottery.detail.rates.length : 0} รายการ`);
              
              // แสดง bet_types
              if (lottery.detail.bet_types && lottery.detail.bet_types.length > 0) {
                console.log(`      - bet_types:`, lottery.detail.bet_types.map(bt => bt.name).join(', '));
              }
              
              // แสดง rates
              if (lottery.detail.rates && lottery.detail.rates.length > 0) {
                console.log(`      - rates:`, lottery.detail.rates.map(r => r.name).join(', '));
              }
            } else {
              console.log(`    ❌ ไม่มีข้อมูล detail`);
            }
          });
        } else {
          console.log(`  ไม่มีข้อมูล lottodialy`);
        }
      });
    } else {
      console.log('❌ Response ไม่ใช่ array');
    }
    
    console.log('\n✅ การทดสอบเสร็จสิ้น');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testCategorizedAPI(); 