import React from 'react';
import { HeadManagerContext } from 'next/dist/shared/lib/head-manager-context.shared-runtime';
import MyApp from '~/pages/_app.page';
import MetaTags from '~/components/MetaTags';
import { getLayout } from '~/components/SiteLayout';
import { DEFAULT_META_DESCRIPTION, DEFAULT_SITE_NAME } from '~/lib/config';
import mockNextRouter from '../plugins/mockNextRouterUtils';

describe('App head tags', () => {
  const mountPage = (Page: any) => {
    mockNextRouter();
    Page.getLayout = getLayout;

    const head: { elements: React.ReactElement[]; isSettled: boolean } = {
      elements: [],
      isSettled: false,
    };
    const headManager = {
      mountedInstances: new Set(),
      updateHead: (elements: React.ReactElement[]) => {
        const content = document.querySelector<HTMLElement>(
          '[data-testid="page"]',
        )?.parentElement;
        head.elements = elements;
        // The layout re-renders with a top padding once it has measured the
        // header. Only the tags set after that are the ones users end up with.
        head.isSettled = parseFloat(content?.style.paddingTop || '0') > 0;
      },
    };
    const App = MyApp as any;

    cy.mount(
      <HeadManagerContext.Provider value={headManager}>
        <App Component={Page} pageProps={{}} />
      </HeadManagerContext.Provider>,
    );

    return cy.wrap(head).should((currentHead) => {
      expect(currentHead.isSettled).to.equal(true);
    });
  };

  const getHead = (elements: React.ReactElement[]) => ({
    title: elements.find((el) => el.type === 'title')?.props.children,
    description: elements.find((el) => el.props.name === 'description')?.props
      .content,
    ogTitle: elements.find((el) => el.props.property === 'og:title')?.props
      .content,
  });

  it('keeps the tags set by the page after the layout re-renders', () => {
    const Page = () => (
      <div data-testid='page'>
        <MetaTags title='FAQ' description='Frequently asked questions' />
      </div>
    );

    mountPage(Page).then((head) => {
      expect(getHead(head.elements)).to.deep.equal({
        title: 'FAQ',
        description: 'Frequently asked questions',
        ogTitle: 'FAQ',
      });
    });
  });

  it('falls back to the site defaults when the page sets no tags', () => {
    const Page = () => <div data-testid='page'>Page</div>;

    mountPage(Page).then((head) => {
      expect(getHead(head.elements)).to.deep.equal({
        title: DEFAULT_SITE_NAME,
        description: DEFAULT_META_DESCRIPTION,
        ogTitle: DEFAULT_SITE_NAME,
      });
    });
  });
});
