import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

interface YeekeeResult {
  roundNumber: number;
  drawTime: string;
  top3: string;
  bottom2: string;
}

interface HotNumber {
  number: string;
  count: number;
}

interface YeekeeStatsProps {
  recentResults: YeekeeResult[];
  hotNumbers: HotNumber[];
  coldNumbers: HotNumber[];
}

export function YeekeeStats({ recentResults, hotNumbers, coldNumbers }: YeekeeStatsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>สถิติและผลย้อนหลัง</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="history">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="history">ผลย้อนหลัง</TabsTrigger>
            <TabsTrigger value="stats">สถิติ</TabsTrigger>
          </TabsList>

          <TabsContent value="history">
            <ScrollArea className="h-[300px]">
              <div className="space-y-2">
                {recentResults.map((result) => (
                  <div
                    key={result.roundNumber}
                    className="p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex justify-between text-sm text-muted-foreground mb-1">
                      <span>รอบที่ {result.roundNumber}</span>
                      <span>{result.drawTime}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-sm">3 ตัวบน</div>
                        <div className="text-2xl font-bold">{result.top3}</div>
                      </div>
                      <div>
                        <div className="text-sm">2 ตัวล่าง</div>
                        <div className="text-2xl font-bold">{result.bottom2}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="stats">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium mb-2">เลขร้อน</h3>
                <div className="space-y-1">
                  {hotNumbers.map((num) => (
                    <div
                      key={num.number}
                      className="flex justify-between items-center p-2 rounded bg-muted/50"
                    >
                      <span className="text-lg font-medium">{num.number}</span>
                      <span className="text-sm text-muted-foreground">
                        {num.count} ครั้ง
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-medium mb-2">เลขเย็น</h3>
                <div className="space-y-1">
                  {coldNumbers.map((num) => (
                    <div
                      key={num.number}
                      className="flex justify-between items-center p-2 rounded bg-muted/50"
                    >
                      <span className="text-lg font-medium">{num.number}</span>
                      <span className="text-sm text-muted-foreground">
                        {num.count} ครั้ง
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
} 