import { registerEnumType } from '@nestjs/graphql';
import { ProjectRole, GlobalRole } from '@prisma/client';

registerEnumType(GlobalRole, {
    name: 'GlobalRole',
    description: 'Global role enum',
});

registerEnumType(ProjectRole, {
    name: 'ProjectRole',
    description: 'Project role enum',
});

export { GlobalRole, ProjectRole };
