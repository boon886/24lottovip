const { execSync } = require('child_process');

function testFrontendRates() {
  try {
    console.log('🧪 ทดสอบ Frontend rates...');
    
    // ทดสอบ API /api/lottery/periods/categorized
    console.log('\n1️⃣ ตรวจสอบข้อมูล rates จาก API');
    const categorizedResponse = execSync('curl -s http://localhost:4001/api/lottery/periods/categorized', { encoding: 'utf8' });
    const categorizedData = JSON.parse(categorizedResponse);
    
    // หาข้อมูลที่มี detail และ rates
    let foundRates = false;
    for (const category of categorizedData) {
      if (category.lottodialy && category.lottodialy.length > 0) {
        for (const lottery of category.lottodialy) {
          if (lottery.detail && lottery.detail[0] && lottery.detail[0].rates) {
            console.log(`\n✅ พบข้อมูล rates ใน ${category.name}:`);
            console.log('Lottery:', lottery.lottoName);
            console.log('Rates:', JSON.stringify(lottery.detail[0].rates, null, 2));
            
                         // ตรวจสอบ rate_detail
             if (lottery.detail[0].rates[0] && lottery.detail[0].rates[0].rate_detail) {
               console.log('\n📊 Rate Detail:');
               lottery.detail[0].rates[0].rate_detail.forEach((rate, index) => {
                 console.log(`${index + 1}. ${rate.bet_type_name} (${rate.bet_type_id}): ${rate.pay}`);
               });
             }
            
            foundRates = true;
            break;
          }
        }
        if (foundRates) break;
      }
    }
    
    if (!foundRates) {
      console.log('❌ ไม่พบข้อมูล rates ใน categorized API');
    }
    
    // ทดสอบ mapping ที่ใช้ใน Frontend
    console.log('\n2️⃣ ทดสอบ Mapping ที่ใช้ใน Frontend');
    const mappings = [
      { frontend: "3-digit-top", api: "3up", name: "3 ตัวบน" },
      { frontend: "3-digit-tod", api: "3toot", name: "3 ตัวโต๊ด" },
      { frontend: "2-digit-top", api: "2up", name: "2 ตัวบน" },
      { frontend: "2-digit-under", api: "2down", name: "2 ตัวล่าง" },
      { frontend: "run-top", api: "1up", name: "วิ่งบน" },
      { frontend: "run-under", api: "1down", name: "วิ่งล่าง" }
    ];
    
    console.log('Mapping ที่ใช้ใน Frontend:');
    mappings.forEach(mapping => {
      console.log(`${mapping.frontend} → ${mapping.api} (${mapping.name})`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testFrontendRates(); 