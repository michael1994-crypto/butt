
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { allFiles } from '@/lib/all-files';

export default function CodePage() {
  return (
    <div className="p-4 sm:p-8 font-code">
      <h1 className="font-headline text-3xl font-bold mb-8">
        Application Source Code
      </h1>
      <div className="space-y-8">
        {allFiles.map((file) => (
          <Card key={file.path}>
            <CardHeader>
              <CardTitle className="text-lg font-mono break-all">{file.path}</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="p-4 bg-muted rounded-md overflow-x-auto text-sm">
                <code>{file.content}</code>
              </pre>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
