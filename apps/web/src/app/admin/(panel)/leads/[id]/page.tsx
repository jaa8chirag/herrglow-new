import { LeadDetailScreen } from "./LeadDetailScreen";

export default function LeadDetail(props: PageProps<"/admin/leads/[id]">) {
  return <LeadDetailScreen params={props.params} kind="leads" />;
}
