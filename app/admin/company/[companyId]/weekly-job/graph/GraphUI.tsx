'use client';
import { Card, CardContent } from '@/components/ui/card';
import { useEmployeesByCompany } from '@/lib/admin-api/api/employee';
import { useEmToFaDisInCompany } from '@/lib/admin-api/api/employee-distance-fa';
import { useFactoriesQuery } from '@/lib/admin-api/api/factory';
import { useFactoryDistancesQuery } from '@/lib/admin-api/api/factory-distance';
import { useLoader } from '@react-three/fiber';
import '@xyflow/react/dist/style.css';
import Cytoscape from 'cytoscape';
import fcose from 'cytoscape-fcose';
import _ from 'lodash';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  GraphCanvas,
  GraphCanvasRef,
  GraphEdge,
  GraphNode,
  NodeRendererProps,
  useSelection,
} from 'reagraph';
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
const GraphUI = () => {
  const { companyId } = useParams();

  const factoryDis = useFactoryDistancesQuery(Number(companyId));
  const factories = useFactoriesQuery(Number(companyId));
  const employees = useEmployeesByCompany(Number(companyId));
  const disEmpToFac = useEmToFaDisInCompany({ companyId: Number(companyId) });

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

      // const edgesBetweenEmployeAndFactory = employees.data?.map((em) => {
      //   return factories.data.map((fa) => ({
      //     id: 'em_2_fa_' + em.id + '_' + fa.id,
      //     source: 'em_' + em.id.toString(),
      //     target: 'fa_' + fa.id.toString(),
      //     distance: 2,
      //   }));
      // });

      const edgesBetweenEmployeAndFactory = disEmpToFac.data?.map((dis) => {
        return {
          id: 'em_2_fa_' + dis.employeeId + '_' + dis.factoryId,
          source: 'em_' + dis.employeeId.toString(),
          target: 'fa_' + dis.factoryId.toString(),
          distance: dis.travel_time_hours,
        };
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
  const graphRef = useRef<GraphCanvasRef | null>(null);
  const { selections, actives, onNodeClick, onCanvasClick } = useSelection({
    ref: graphRef,
    nodes: nodes,
    edges: edges,
    pathSelectionType: 'in',
  });
  return (
    <div style={{ width: '1400px', height: '1000px' }}>
      <GraphCanvas
        selections={selections}
        actives={actives}
        onCanvasClick={onCanvasClick}
        onNodeClick={onNodeClick}
        ref={graphRef}
        edgeArrowPosition="none"
        labelType="all"
        nodes={nodes}
        edges={edges}
        onEdgeContextMenu={(e) => {
          console.log('context');
        }}
        animated={true}
        draggable={true}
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

export default GraphUI;
