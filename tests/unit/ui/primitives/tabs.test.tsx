import {cleanup, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {afterEach, describe, expect, test} from 'vitest';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../../../../src/ui/primitives/tabs';

describe('Tabs primitive', () => {
  afterEach(() => {
    cleanup();
  });

  test('activates initial tab and switches via click', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsContent value="account">Account body</TabsContent>
        <TabsContent value="password">Password body</TabsContent>
      </Tabs>,
    );
    expect(screen.getByText('Account body')).toBeInTheDocument();
    expect(screen.queryByText('Password body')).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', {name: 'Password'}));
    expect(screen.getByText('Password body')).toBeInTheDocument();
    expect(screen.queryByText('Account body')).not.toBeInTheDocument();
  });

  test('arrow keys move between tab triggers', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
          <TabsTrigger value="c">C</TabsTrigger>
        </TabsList>
        <TabsContent value="a">A body</TabsContent>
        <TabsContent value="b">B body</TabsContent>
        <TabsContent value="c">C body</TabsContent>
      </Tabs>,
    );
    screen.getByRole('tab', {name: 'A'}).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', {name: 'B'})).toHaveFocus();
    expect(screen.getByText('B body')).toBeInTheDocument();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', {name: 'A'})).toHaveFocus();
  });

  test('Tabs supports horizontal and vertical orientations', () => {
    const {unmount} = render(
      <Tabs orientation="vertical" defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Body</TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole('tablist').getAttribute('data-orientation')).toBe(
      'vertical',
    );
    unmount();
  });

  test('TabsList supports line variant', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList variant="line">
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Body</TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole('tablist').getAttribute('data-variant')).toBe(
      'line',
    );
  });

  test('TabsList omitted variant defaults to default', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Body</TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole('tablist').getAttribute('data-variant')).toBe(
      'default',
    );
  });

  test('Tabs supports custom root className and controlled value', () => {
    render(
      <Tabs value="a" onValueChange={() => {}} className="custom-tabs">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">A body</TabsContent>
        <TabsContent value="b">B body</TabsContent>
      </Tabs>,
    );
    expect(screen.getByText('A body')).toBeInTheDocument();
  });

  test('TabsList and TabsTrigger merge custom classNames', () => {
    render(
      <Tabs defaultValue="a">
        <TabsList className="list-extra">
          <TabsTrigger value="a" className="trigger-extra">
            A
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a" className="content-extra">
          Body
        </TabsContent>
      </Tabs>,
    );
    expect(screen.getByRole('tablist').className).toContain('list-extra');
    expect(screen.getByRole('tab').className).toContain('trigger-extra');
    expect(screen.getByText('Body').className).toContain('content-extra');
  });

  test('TabsTrigger supports disabled state', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" disabled>
            B
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">Content</TabsContent>
        <TabsContent value="b">Disabled content</TabsContent>
      </Tabs>,
    );
    await user.click(screen.getByRole('tab', {name: 'B'}));
    expect(screen.queryByText('Disabled content')).not.toBeInTheDocument();
  });
});
