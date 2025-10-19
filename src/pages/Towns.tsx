import React from 'react';
import { Card, CardContent } from '../components/ui/Card';

const TownsPage = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-6">Town Management</h1>
      <Card className="bg-secondary/50 border-secondary">
        <CardContent className="p-10 text-center">
          <p className="text-muted-foreground">Town management interface will be built here.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default TownsPage;
