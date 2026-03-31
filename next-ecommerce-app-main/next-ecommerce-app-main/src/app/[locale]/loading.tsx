import { getTranslations } from 'next-intl/server';

export default async function Loading() {
  const t = await getTranslations('loading');

  return (
    <div className="flex flex-col justify-center items-center min-h-screen">
      <div className="relative w-10 h-10 border-t-4 border-b-4 border-gray-500 rounded-full animate-spin"></div>
      <h1 className="text-gray-700 text-xl font-semibold mt-6">
        {t('title')}
      </h1>
      <p className="text-gray-600 mt-3 text-center max-w-sm text-base">
        {t('desc')}
      </p>
    </div>
  );
}