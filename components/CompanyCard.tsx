'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { useCompanyStore } from '@/lib/store/useCompanyStore';
import { Building2, Globe, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';

type CompanyCardProps = {
  id: number;
  name: string;
  logoUrl?: string;
  location?: string;
  website?: string;
  description?: string;
  onView?: () => void;
  onFollow?: () => void;
};

export default function CompanyCard({
  id,
  name,
  logoUrl,
  location,
  website,
  description,
}: CompanyCardProps) {
  const route = useRouter();
  const { selectCompany } = useCompanyStore();
  return (
    <Card className=" rounded-2xl shadow-sm hover:shadow-md transition-all">
      <CardHeader className="flex flex-col items-center text-center space-y-3">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={`${name} logo`}
            className="w-16 h-16 rounded-full object-cover border"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
            <Building2 className="w-8 h-8 text-gray-500" />
          </div>
        )}
        <h3 className="text-lg font-semibold text-gray-900">{name}</h3>
        {location && (
          <div className="flex items-center text-sm text-gray-500">
            <MapPin className="w-4 h-4 mr-1" />
            {location}
          </div>
        )}
      </CardHeader>

      {description && (
        <CardContent className=" overflow-hidden">
          <p className="text-sm text-gray-600 line-clamp-3 ">{description}</p>
        </CardContent>
      )}

      <CardFooter className="flex flex-col space-y-2">
        {website && (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center text-sm text-indigo-600 hover:underline">
            <Globe className="w-4 h-4 mr-1" />{' '}
            {website.replace(/^https?:\/\//, '')}
          </a>
        )}

        <div className="flex gap-2 w-full mt-2">
          <Button
            className="flex-1"
            onClick={() => {
              selectCompany(id);

              route.push(`${id}`);
            }}
            variant="default">
            Xem chi tiết
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
