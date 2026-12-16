import { useState, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import DemoSignup from '@site/src/components/DemoSignup';
import { DOCKER_GROUP_FIX, LINUX_MAC_INSTALL } from '@site/src/installCommands';
import styles from './styles.module.css';

/**
 * The two things a visitor can do, side by side and equally weighted:
 * try the running product, or install their own.
 *
 * Deliberately not a separate tour page — the choice and the first step of
 * each path are on the same screen, so nobody has to guess which link is
 * "the demo one".
 */
function CopyButton({ text }: { text: string }): ReactNode {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed'); // e.g. a page opened over plain http: select the text instead
    }
    setTimeout(() => setState('idle'), 2000);
  };
  return (
    <button type="button" className={styles.copyBtn} onClick={copy} aria-label="Copy the install command">
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Select and copy' : 'Copy'}
    </button>
  );
}

export default function ChoosePath(): ReactNode {
  return (
    <section className={styles.section}>
      <div className="container">
        <div className={styles.head}>
          <h2 className={styles.title}>Two ways in</h2>
          <p className={styles.subtitle}>
            See it running on our servers, or stand it up on yours. Both take about fifteen minutes.
          </p>
        </div>

        <div className={styles.grid}>
          <DemoSignup />

          <div className={styles.installCard}>
            <h3 className={styles.installTitle}>Install on your own server</h3>
            <p className={styles.installSubtitle}>
              One command brings up the setup wizard. It handles domain, SSL, accounts, GenAI
              providers, licence and optional services, then deploys the stack.
            </p>

            <div className={styles.codeBlock}>
              <div className={styles.codeHead}>
                <span className={styles.codeDot} />
                <span className={styles.codeDot} />
                <span className={styles.codeDot} />
                <span className={styles.codeLabel}>your server — Linux / macOS</span>
                <CopyButton text={LINUX_MAC_INSTALL} />
              </div>
              {/* The same command as the Install page, from the same module: an installer
                  started without DOCKER_USERNAME / DOCKER_TOKEN cannot pull Olympus's own
                  images. This box used to show a shorter command without them. */}
              <pre className={styles.code}>
                <code>{LINUX_MAC_INSTALL}</code>
              </pre>
            </div>

            <p className={styles.dockerHint}>
              Linux says <code>permission denied … docker.sock</code>? Run{' '}
              <code>{DOCKER_GROUP_FIX}</code> once, then the command again.
            </p>

            <p className={styles.thenLine}>
              Then open <code>http://&lt;server-ip&gt;:8888</code> and follow the 9-step wizard. On
              Windows, use the PowerShell or Command Prompt command in the{' '}
              <Link to="/docs/install">install guide</Link>.
            </p>

            <ol className={styles.steps}>
              <li>Check the system requirements</li>
              <li>Run the command above</li>
              <li>Walk the wizard — domain, SSL, accounts, GenAI, licence</li>
              <li>Deploy, then mount your first share</li>
            </ol>

            <div className={styles.installActions}>
              <Link className={styles.installCta} to="/docs/intro">
                Read the install guide →
              </Link>
              <Link className={styles.installSecondary} to="/docs/system-requirements">
                System requirements
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
