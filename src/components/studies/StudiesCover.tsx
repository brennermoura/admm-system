import {
  PageCover,
  type PageCoverBreadcrumbItem,
} from "@/components/common/PageCover";

type StudiesCoverProps = {
  backLabel: string;
  backTo: string;
  badgeLabel: string;
  breadcrumbs?: PageCoverBreadcrumbItem[];
  imageUrl: string;
  subtitle?: string | null;
  title: string;
};

export function StudiesCover({
  backLabel,
  backTo,
  badgeLabel,
  breadcrumbs,
  imageUrl,
  subtitle,
  title,
}: StudiesCoverProps) {
  return (
    <PageCover
      backLabel={backLabel}
      backTo={backTo}
      badgeLabel={badgeLabel}
      breadcrumbs={breadcrumbs}
      imageUrl={imageUrl}
      subtitle={subtitle}
      title={title}
    />
  );
}
