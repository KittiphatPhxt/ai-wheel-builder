import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Sparkles } from 'lucide-react';
import { mergeFiles, type SiteFiles } from '@/lib/zip';

interface PublicSite {
  id: string;
  title: string;
  html: string;
  files: SiteFiles | null;
  is_public: boolean;
}

interface ViewSiteProps {
  subdomain?: string;
}

const ViewSite = ({ subdomain }: ViewSiteProps) => {
  // If not rendered via subdomain, try to get ID from router params
  const params = useParams<{ id: string }>();
  const id = params.id;
  
  const siteIdOrSubdomain = subdomain || id;

  const [site, setSite] = useState<PublicSite | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    if (!siteIdOrSubdomain) return;
    let alive = true;
    (async () => {
      try {
        let query = supabase.from('sites').select('id, title, html, files, is_public');
        
        if (subdomain) {
          query = query.eq('subdomain', subdomain);
        } else {
          query = query.eq('id', id!);
        }

        const { data, error } = await query.maybeSingle();
        if (!alive) return;
        if (error || !data) {
          setError('not_found');
        } else {
          setSite(data as unknown as PublicSite);
          document.title = `${data.title} · AI Web-Builder`;
        }
      } catch (e) {
        console.error(e);
        if (alive) setError('not_found');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [siteIdOrSubdomain, subdomain, id]);

  const renderHtml = useMemo(() => {
    if (!site) return '';
    return site.files ? mergeFiles(site.files) : (site.html ?? '');
  }, [site]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground animate-page-enter">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !site) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-8 text-center animate-page-enter">
        <Sparkles className="h-10 w-10 text-primary mb-4" />
        <h1 className="font-display text-2xl font-bold">
          Site not found
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          The link may be expired or the site was deleted.
        </p>
        <a href="/" className="mt-6 text-sm text-primary-glow underline">← Back to home</a>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-white animate-page-enter">
      <iframe
        key={iframeKey}
        title={site.title}
        srcDoc={renderHtml}
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
        onError={() => setIframeKey((k) => k + 1)}
      />
    </div>
  );
};

export default ViewSite;
