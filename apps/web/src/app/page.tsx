import { Button, Card, Space } from 'antd';
import Paragraph from 'antd/es/typography/Paragraph';
import Title from 'antd/es/typography/Title';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-16">
      <Card className="w-full">
        <Space orientation="vertical" size="large">
          <Title level={1}>Marketplace Training</Title>
          <Paragraph>
            The workspace foundation is ready. Product browsing is added in the
            next vertical slice.
          </Paragraph>
          <Link href="/products">
            <Button type="primary">Open products</Button>
          </Link>
        </Space>
      </Card>
    </main>
  );
}
