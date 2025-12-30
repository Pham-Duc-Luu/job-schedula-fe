'use client';
import { Card, CardContent } from '@/components/ui/card';
import { useEmployeesByCompany } from '@/lib/admin-api/api/employee';
import { useFactoriesQuery } from '@/lib/admin-api/api/factory';
import { useFactoryDistancesQuery } from '@/lib/admin-api/api/factory-distance';
import { useLoader } from '@react-three/fiber';
import '@xyflow/react/dist/style.css';
import Cytoscape from 'cytoscape';
import fcose from 'cytoscape-fcose';
import _ from 'lodash';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { GraphCanvas, GraphEdge, GraphNode, NodeRendererProps } from 'reagraph';
import { TextureLoader } from 'three';
import FactoryDistanceForm from './FactoryDistanceForm';
Cytoscape.use(fcose);

export interface FactoryNode {
  id: string;
  name: string;
}

export interface FactoryEdge {
  source: string;
  target: string;
  distance: number; // km
}
interface Props {
  nodes: FactoryNode[];
  edges: FactoryEdge[];
}
const page = () => {
  // const nodes = [
  //   { id: 'f1', name: 'Nhà máy 1' },
  //   { id: 'f2', name: 'Nhà máy 2' },
  //   { id: 'f3', name: 'Nhà máy 3' },
  //   { id: 'f4', name: 'Nhà máy 4' },
  // ];

  // const edges = [
  //   { source: 'f1', target: 'f2', distance: 100 },
  //   { source: 'f2', target: 'f3', distance: 10 },
  //   { source: 'f1', target: 'f3', distance: 10 },
  //   { source: 'f1', target: 'f4', distance: 10 },
  // ];

  const { companyId } = useParams();

  const factoryDis = useFactoryDistancesQuery(Number(companyId));
  const factories = useFactoriesQuery(Number(companyId));
  const employees = useEmployeesByCompany(Number(companyId));

  const [nodes, setNodes] = useState<
    { id: string; name: string; icon: string }[]
  >([]);

  const [edges, setedges] = useState<
    { source: string; target: string; distance: number; id: string }[]
  >([]);

  useEffect(() => {
    if (factoryDis.data && factories.data) {
      const factoryNode =
        factories.data?.map((n) => ({
          id: 'fa_' + n.id.toString(),
          name: n.name,
          icon: '/factory.svg',
        })) ?? [];

      const employeeNode =
        employees.data?.map((em) => ({
          id: 'em_' + em.id.toString(),
          name: em.fullName,
          icon: '/house.svg',
        })) ?? [];

      const edgesBetweenFactory =
        factoryDis.data?.map((e) => ({
          id: 'fa_2_fa_' + e.id,
          source: 'fa_' + e.factory_from_id.toString(),
          target: 'fa_' + e.factory_to_id.toString(),
          distance: e.travel_time_hours ?? 0,
        })) ?? [];

      const edgesBetweenEmployeAndFactory = employees.data?.map((em) => {
        return factories.data.map((fa) => ({
          id: 'em_2_fa_' + em.id + '_' + fa.id,
          source: 'em_' + em.id.toString(),
          target: 'fa_' + fa.id.toString(),
          distance: 2,
        }));
      });

      setNodes([...factoryNode, ...employeeNode]);

      setedges([
        ...edgesBetweenFactory,
        ..._.flatten(edgesBetweenEmployeAndFactory),
      ]);
    }
  }, [factoryDis.data, factories.data, employees.data]);

  return (
    <div className=" flex flex-col w-full">
      <div className="p-6 w-full">
        <div className=" flex  justify-between">
          <h1 className="text-2xl font-bold mb-4">Quản lý nhà máy </h1>

          <FactoryDistanceForm></FactoryDistanceForm>
        </div>
      </div>

      <Card>
        {/* <CardHeader>
          <CardTitle>Card Title</CardTitle>
          <CardDescription>Card Description</CardDescription>
          <CardAction>Card Action</CardAction>
        </CardHeader> */}
        <CardContent className=" flex justify-center items-center">
          <div
            style={{ width: '1400px', height: '1000px', position: 'relative' }}>
            <FactoryGraph
              nodes={nodes.map((node) => ({
                id: node.id,
                label: node.name,
                icon: node.icon,
                size: 2,
              }))}
              edges={edges.map((edge) => ({
                id: edge.id.toString(),
                source: edge.source,
                target: edge.target,
                label: edge.distance.toString() + ' giờ',
              }))}
            />
          </div>
        </CardContent>
        {/* <CardFooter>
          <p>Card Footer</p>
        </CardFooter> */}
      </Card>
    </div>
  );
};

export const FactoryGraph = ({
  nodes = [
    {
      id: '1',
      label: '1',
    },
    {
      id: '2',
      icon: '/scan-face.svg',
      label: '2',
    },
  ],
  edges = [
    {
      source: '1',
      target: '2',
      id: '1-2',
      label: '1-2',
    },
    {
      source: '2',
      target: '1',
      id: '2-1',
      label: '2-1',
    },
  ],
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
}) => {
  return (
    <div style={{ width: '1400px', height: '1000px' }}>
      <GraphCanvas
        edgeArrowPosition="none"
        labelType="all"
        nodes={nodes}
        edges={edges}
        animated={true}
        layoutType="forceDirected2d"
        defaultNodeSize={2}
        layoutOverrides={{
          nodeStrength: -1000, // 👈 đẩy node xa nhau
          linkDistance: 300, // 👈 giữ edge dài hơn
        }}
        // renderNode={({ size, opacity, ...pops }) => {
        //   const texture = useLoader(TextureLoader, '/factory.svg');

        //   return (
        //     <mesh>
        //       <planeGeometry args={[size, size]} />
        //       <meshBasicMaterial map={texture} transparent opacity={opacity} />
        //     </mesh>
        //   );
        // }}
        aggregateEdges={true}
      />
    </div>
  );
};

export const SvgNode: React.FC<NodeRendererProps> = ({ size, opacity }) => {
  const texture = useLoader(TextureLoader, '/factory.svg');

  return (
    <mesh>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} />
    </mesh>
  );
};

export default page;
