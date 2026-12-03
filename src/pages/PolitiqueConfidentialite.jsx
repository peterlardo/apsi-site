import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Eye, Lock, Mail } from "lucide-react";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import { useContent } from "../context/ContentContext";
import { contactApi } from "../lib/api";

export default function PolitiqueConfidentialite() {
  const { content: { COMPANY, CONTACT_CARDS } } = useContent();
  return (
    <>
      <PageHero
        title={<>Politique de <em>confidentialité</em></>}
        crumbs={[{ label: "Confidentialité" }]}
      />
      <section className="section">
        <div className="container legal-content">
          <Reveal>
            <p className="lead">
              La présente Politique de confidentialité a pour objet d'informer les utilisateurs du site
              internet apsi.cg sur les conditions dans lesquelles leurs données à caractère personnel
              sont collectées, utilisées, conservées et protégées, conformément à la loi n° 29-2019
              du 10 octobre 2019 et au RGPD.
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h2>1) Introduction</h2>
            <p>
              La présente Politique de confidentialité a pour objet d'informer les utilisateurs du site internet apsi.cg accessible à l'adresse www.apsi.cg, sur les conditions dans lesquelles leurs données à caractère personnel sont collectées, utilisées, conservées et protégées.
            </p>
            <p>
              L'Association des Professionnels de la Sécurité de l'Information du Congo (« APSI-CG », « nous ») attache une importance particulière à la protection de la vie privée et des données à caractère personnel des utilisateurs de son site internet apsi.cg (le « Site »). À cet titre, l'APSI-CG s'engage à traiter les données à caractère personnel des utilisateurs de manière loyale, transparente et sécurisée, conformément à la législation applicable en République du Congo, notamment à la loi n° 29-2019 du 10 octobre 2019 portant protection des données à caractère personnel, ainsi qu'aux autres textes internationaux tels que le Règlement Général sur la Protection des Données (RGPD).
            </p>
            <p>La présente politique explique notamment :</p>
            <ul className="check-list">
              <li>Quelles données à caractère personnel sont collectées;</li>
              <li>Pourquoi elles sont collectées;</li>
              <li>Sur quelle base juridique elles sont traitées;</li>
              <li>Pendant combien de temps elles sont conservées;</li>
              <li>À qui elles peuvent être communiquées;</li>
              <li>Quels sont les droits des personnes concernées;</li>
              <li>Comment ces droits peuvent être exercés;</li>
              <li>Quelles mesures sont prises pour assurer leur sécurité.</li>
            </ul>
          </Reveal>

          <Reveal delay={160}>
            <h2>2) Responsable du traitement</h2>
            <p>Le responsable des traitements de données à caractère personnel dans le cadre du site est :</p>
            <p>
              <strong>Association des Professionnels de la Sécurité des Systèmes d'Information</strong><br />
              Siège social : 5 rue mongopotopoto<br />
              Téléphone : +242057284902 / 064047304<br />
              Adresse électronique : contact@apsi.cg<br />
              Site internet : www.apsi.cg<br />
              Représenté par son président, M. Murphy SEMO
            </p>
            <p>
              <strong>Les Délégués à la protection des données sont :</strong><br />
              M. NKODIA SAMBA Andy<br />
              Mme Esther BOTOULI<br />
              Adresse électronique : <a href="mailto:dpo@apsi.cg">dpo@apsi.cg</a>
            </p>
            <p>
              Le responsable du traitement détermine les finalités et les moyens des traitements de données à caractère personnel mis en œuvre dans le cadre du site.
            </p>
          </Reveal>

          <Reveal delay={240}>
            <h2>3) Champ d'application</h2>
            <p>
              La présente politique s'applique à toute personne utilisant notre site notamment aux visiteurs, membres, partenaires, participants aux activités, personnes utilisant les formulaires de contact ou d'inscription et, plus généralement, à toute personne communiquant volontairement des données personnelles à l'APSI-CG.
            </p>
            <p>
              Elle concerne les données collectées directement auprès des utilisateurs ainsi que certaines données collectées automatiquement lors de leur navigation sur le site.
            </p>
          </Reveal>

          <Reveal delay={320}>
            <h2>4) Qu'est-ce qu'une donnée à caractère personnel ?</h2>
            <p>
              Une donnée à caractère personnel désigne toute information permettant d'identifier directement ou indirectement une personne physique.
            </p>
            <p>Il peut notamment s'agir :</p>
            <ul className="check-list">
              <li>Du nom et du prénom;</li>
              <li>De l'adresse électronique;</li>
              <li>D'un numéro de téléphone;</li>
              <li>De l'adresse postale;</li>
              <li>De l'identifiant utilisateur;</li>
              <li>De l'adresse IP;</li>
              <li>Des données de connexion;</li>
              <li>Des données relatives à la navigation;</li>
              <li>Des informations communiquées dans un formulaire / newsletter;</li>
              <li>Des photographies ou contenus permettant d'identifier une personne;</li>
              <li>De toute autre information permettant d'identifier directement ou indirectement une personne.</li>
            </ul>
            <p>
              La nature exacte des données collectées dépend des services utilisés sur le site.
            </p>
          </Reveal>

          <Reveal delay={400}>
            <h2>5) Données personnelles collectées</h2>
            <p>
              Selon les fonctionnalités proposées sur le site, nous pouvons être amenés à collecter les catégories de données suivantes :
            </p>

            <h3>5.1) Données d'identification</h3>
            <ul className="check-list">
              <li>Nom;</li>
              <li>Prénom;</li>
              <li>Civilité;</li>
              <li>Fonction ou profession, lorsque nécessaire.</li>
            </ul>

            <h3>5.2) Données de contact</h3>
            <ul className="check-list">
              <li>Adresse électronique;</li>
              <li>Numéro de téléphone;</li>
              <li>Adresse postale;</li>
              <li>Coordonnées professionnelles.</li>
            </ul>

            <h3>5.3) Données relatives à l'utilisation du site</h3>
            <ul className="check-list">
              <li>Adresse IP;</li>
              <li>Date et heure de connexion;</li>
              <li>Type de navigateur;</li>
              <li>Système d'exploitation;</li>
              <li>Pages consultées;</li>
              <li>Données relatives à la navigation;</li>
              <li>Données techniques nécessaires à la sécurité et au fonctionnement du site.</li>
            </ul>

            <h3>5.4) Données communiquées volontairement</h3>
            <p>
              Les utilisateurs peuvent également fournir des données personnelles lorsqu'ils :
            </p>
            <ul className="check-list">
              <li>Utilisent le formulaire de contact;</li>
              <li>S'inscrivent à une activité;</li>
              <li>Demandent des informations;</li>
              <li>S'abonnent à une newsletter;</li>
              <li>Adhèrent à l'association;</li>
              <li>Participent à un événement;</li>
              <li>Répondent à un questionnaire;</li>
              <li>Communiquent avec l'organisation par courrier électronique.</li>
            </ul>
            <p>
              Nous ne collectons que les données nécessaires à la réalisation des finalités poursuivies.
            </p>
            <p>
              Le Site ne collecte aucune donnée sensible (origine ethnique ou régionale, opinions politiques, convictions religieuses, données de santé, données génétiques, etc.) et ne vous demandera jamais de telles informations sans motif légitime et consentement exprès.
            </p>
          </Reveal>

          <Reveal delay={480}>
            <h2>6) Modalités de collecte des données</h2>
            <p>
              Les données peuvent être collectées :
            </p>
            <ul className="check-list">
              <li>Directement auprès de l'utilisateur;</li>
              <li>Lors de l'utilisation des formulaires présents sur le site;</li>
              <li>Lors de l'inscription à un service;</li>
              <li>Lors de l'envoi d'un courrier électronique;</li>
              <li>Automatiquement lors de la navigation sur le site, notamment par l'intermédiaire de cookies et technologies similaires;</li>
              <li>Lorsque l'utilisateur participe volontairement à une activité ou à un événement organisé par l'APSI-CG.</li>
            </ul>
            <p>
              Lorsque la collecte repose sur le consentement, celui-ci doit être libre, spécifique, éclairé et non équivoque.
            </p>
          </Reveal>

          <Reveal delay={560}>
            <h2>7) Finalités des traitements</h2>
            <p>Les données personnelles collectées peuvent être traitées pour les finalités suivantes :</p>
            <ul className="check-list">
              <li>Répondre aux demandes adressées via le formulaire de contact;</li>
              <li>Fournir les informations demandées par l'utilisateur;</li>
              <li>Gérer les inscriptions aux activités et événements;</li>
              <li>Gérer les adhésions et les relations avec les membres;</li>
              <li>Envoyer des communications institutionnelles;</li>
              <li>Envoyer une newsletter lorsque l'utilisateur y a consenti;</li>
              <li>Assurer la sécurité du site et prévenir les utilisations frauduleuses;</li>
              <li>Assurer le fonctionnement technique du site;</li>
              <li>Améliorer les services proposés;</li>
              <li>Réaliser des statistiques de fréquentation et d'utilisation du site;</li>
              <li>Organiser des formations, conférences ou événements;</li>
              <li>Assurer le suivi des partenariats et relations institutionnelles;</li>
              <li>Respecter les obligations légales et réglementaires applicables;</li>
              <li>Défendre les droits et intérêts légitimes de l'organisation lorsque cela est nécessaire.</li>
            </ul>
            <p>
              Les données ne sont pas utilisées à des fins incompatibles avec celles pour lesquelles elles ont été collectées.
            </p>
          </Reveal>

          <Reveal delay={640}>
            <h2>8) Bases légales des traitements</h2>
            <p>
              Conformément à la loi n° 29-2019 du 10 octobre 2019 relative à la protection des données à caractère personnel, chaque traitement mis en œuvre par l'APSI-CG repose, selon leur nature, sur l'une ou plusieurs des bases légales suivantes.
            </p>

            <h3>8.1) Du consentement</h3>
            <p>
              Lorsque le traitement nécessite le consentement de la personne, celui-ci est recueilli préalablement au traitement. La personne peut retirer son consentement dans les conditions prévues par la réglementation applicable.
            </p>

            <h3>8.2) De l'exécution d'un contrat</h3>
            <p>
              Lorsque le traitement est nécessaire à l'exécution d'un contrat ou de mesures précontractuelles demandées par la personne concernée.
            </p>

            <h3>8.3) Du respect d'une obligation légale</h3>
            <p>
              Lorsque le traitement est nécessaire au respect d'une obligation imposée à l'APSI-CG par la législation ou la réglementation.
            </p>

            <h3>8.4) De l'intérêt légitime</h3>
            <p>
              Lorsque le traitement est nécessaire à la poursuite d'un intérêt légitime de l'APSI-CG, sous réserve que les droits et libertés des personnes concernées soient préservés.
            </p>

            <h3>8.5) De l'intérêt public ou de toute autre base légalement applicable</h3>
            <p>
              Lorsque le traitement est nécessaire à l'accomplissement d'une mission d'intérêt public ou repose sur une autre base prévue par la législation applicable.
            </p>
          </Reveal>

          <Reveal delay={720}>
            <h2>9) Caractère obligatoire ou facultatif des données</h2>
            <p>
              Lorsque certaines données sont indispensables à la réalisation d'un service, les champs concernés sont signalés comme obligatoires.
            </p>
            <p>
              Lorsque l'utilisateur ne fournit pas les données nécessaires à la réalisation d'une demande ou d'un service, l'APSI-CG peut être dans l'impossibilité de répondre à cette demande ou de fournir le service concerné.
            </p>
            <p>
              Les données facultatives sont clairement identifiées lorsque cela est nécessaire.
            </p>
          </Reveal>

          <Reveal delay={800}>
            <h2>10) Destinataires des données</h2>
            <p>
              Les données personnelles sont accessibles uniquement aux personnes habilitées dans le cadre de leurs fonctions. Selon les traitements concernés, les données peuvent être accessibles :
            </p>
            <ul className="check-list">
              <li>Aux membres habilités de l'APSI-CG dans la limite de leur fonction;</li>
              <li>Aux personnes chargées de la gestion administrative;</li>
              <li>Aux responsables des activités concernées;</li>
              <li>Aux prestataires techniques;</li>
              <li>À l'hébergeur du site;</li>
              <li>Aux prestataires chargés de la maintenance informatique;</li>
              <li>Aux prestataires d'envoi d'e-mails, lorsque cela est nécessaire;</li>
              <li>Aux autorités administratives ou judiciaires lorsque la loi l'impose.</li>
            </ul>
            <p>
              Les destinataires sont tenus de respecter la confidentialité et la sécurité des données auxquelles ils ont accès et nous y veillons scrupuleusement.
            </p>
            <p>
              Nous ne partageons pas vos données avec des tiers à des fins commerciales. Une communication à des tiers ne pourrait intervenir que si la loi l'exige, ou avec votre consentement préalable.
            </p>
          </Reveal>

          <Reveal delay={880}>
            <h2>11) Sous-traitants</h2>
            <p>
              Lorsque nous faisons appel à des prestataires pour traiter certaines données personnelles, ceux-ci sont sélectionnés en tenant compte de leur capacité à assurer un niveau approprié de sécurité et de confidentialité.
            </p>
            <p>
              Les sous-traitants ne peuvent utiliser les données personnelles que conformément aux instructions qui leur sont données et aux finalités prévues.
            </p>
            <p>Les principaux sous-traitants sont :</p>
            <ul className="check-list">
              <li><strong>Hébergeur :</strong> O2SWITCH, France</li>
              <li><strong>Prestataire de maintenance :</strong> EROSIS-CONSEIL, Rép. du Congo</li>
              <li><strong>Prestataire de messagerie :</strong> O2SWITCH, France</li>
            </ul>

            <h3>Autres prestataires : Cloudflare, Inc.</h3>
            <p>
              Cloudflare intervient en tant que prestataire technique pour la sécurité, la performance et la disponibilité du site. Ses services n'impliquent pas la lecture du contenu de vos messages, mais un traitement technique transitoire du trafic.
            </p>

            <h3>Protection contre les attaques</h3>
            <ul className="check-list">
              <li><strong>Attaques DDoS :</strong> Il absorbe et filtre les volumes massifs de trafic frauduleux pour empêcher la mise hors ligne de votre serveur.</li>
              <li><strong>Pare-feu (WAF) :</strong> Il bloque les injections de code malveillant, les tentatives de piratage et les failles de sécurité courantes.</li>
              <li><strong>Gestion des robots :</strong> Il identifie et bloque les bots malveillants, les spams de commentaires et les tentatives de force brute sur vos formulaires de connexion.</li>
            </ul>

            <h3>Chiffrement et confidentialité</h3>
            <ul className="check-list">
              <li><strong>Certificats SSL/TLS :</strong> Il active facilement le protocole HTTPS pour chiffrer les données échangées entre le navigateur de l'internaute et votre site.</li>
              <li><strong>Mode « Sous attaque » :</strong> Un interrupteur d'urgence s'active pour soumettre les visiteurs à un défi de vérification avant d'accéder au site en cas de cyberattaque active.</li>
            </ul>
          </Reveal>

          <Reveal delay={960}>
            <h2>12) Transferts internationaux de données</h2>
            <p>
              Dans le cadre des prestations listées à la rubrique 11, certaines données techniques (adresse IP, logs de sécurité, e-mails transactionnels) peuvent être traitées depuis un pays situé en dehors de la République du Congo.
            </p>
            <ul className="check-list">
              <li><strong>O2SWITCH (France, UE) :</strong> pays disposant d'une protection adéquate au sens du RGPD — aucun mécanisme complémentaire requis. Données concernées : hébergement et messagerie.</li>
              <li><strong>Cloudflare, Inc. (États-Unis / réseau mondial) :</strong> protection assurée par le <em>Data Privacy Framework</em> UE–États-Unis lorsqu'il est applicable et, à défaut, par des <em>Clauses Contractuelles Types</em> (CCT) de la Commission européenne + mesures complémentaires (chiffrement TLS 1.2+, pseudonymisation de l'IP, filtrage à la périphérie). Données concernées : adresse IP tronquée, logs de sécurité, en-têtes HTTP — aucune lecture du contenu des messages.</li>
            </ul>
            <p>
              Les transferts transfrontaliers sont encadrés par la loi n° 29-2019 (flux transfrontaliers) et, pour les personnes situées dans l'UE/EEE, par les articles 44 à 49 du RGPD. Une copie des garanties (CCT / DPF) peut être obtenue sur demande auprès du DPO : <a href="mailto:dpo@apsi.cg">dpo@apsi.cg</a>.
            </p>
            <p>
              Destination par défaut du stockage : République du Congo / France (UE). Aucun transfert vers un autre pays n'est réalisé sans information préalable des personnes concernées.
            </p>
          </Reveal>

          <Reveal delay={1040}>
            <h2>13) Durée de conservation des données</h2>
            <p>
              Les données ne sont conservées que pendant la durée strictement nécessaire aux finalités, puis supprimées, anonymisées ou archivées à accès restreint lorsque la loi l'impose. Les durées ci-dessous courent à compter de la dernière interaction utile.
            </p>
            <table className="legal-table">
              <thead>
                <tr>
                  <th>Catégorie / Traitement</th>
                  <th>Durée active</th>
                  <th>Sort à échéance</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Messages via formulaire de contact</td><td>3 ans</td><td>Suppression ou anonymisation</td></tr>
                <tr><td>Inscriptions formations / événements</td><td>3 ans après l'événement, puis 5 ans en archive intermédiaire (preuve)</td><td>Anonymisation</td></tr>
                <tr><td>Adhésions et cotisations (membres)</td><td>Durée d'adhésion + 5 ans (obligations comptables)</td><td>Archivage restreint puis suppression</td></tr>
                <tr><td>Newsletter (consentement)</td><td>Jusqu'au retrait du consentement ou 3 ans d'inactivité</td><td>Désinscription + suppression sous 1 mois</td></tr>
                <tr><td>Logs techniques / sécurité (IP, pare-feu Cloudflare)</td><td>6 à 13 mois (13 mois max pour la sécurité active, 6 mois en base active Cloudflare puis agrégation)</td><td>Suppression / agrégation anonyme</td></tr>
                <tr><td>Cookies et traceurs (cf. §17)</td><td>6 mois pour le bandeau, 13 mois max pour la mesure d'audience (recommandation CNIL)</td><td>Expiration automatique</td></tr>
                <tr><td>Exercice des droits (demandes RGPD)</td><td>6 ans (prescription et preuve du respect des droits)</td><td>Archivage à accès restreint</td></tr>
              </tbody>
            </table>
            <p>
              Les durées sont suspendues en cas de contentieux (conservation jusqu'à l'extinction des recours). Les archives à accès restreint ne sont accessibles qu'au DPO et à la direction, avec journalisation des accès.
            </p>
          </Reveal>

          <Reveal delay={1120}>
            <h2>14) Droits des personnes concernées</h2>
            <p>
              Conformément à la législation applicable, toute personne concernée peut, dans les conditions prévues par celle-ci, exercer notamment les droits suivants :
            </p>

            <h3>Droit d'accès</h3>
            <p>
              La personne peut demander à obtenir gratuitement confirmation que ses données personnelles sont traitées et, lorsque cela est applicable, accéder aux informations relatives à ce traitement.
            </p>

            <h3>Droit de rectification</h3>
            <p>
              La personne peut demander la correction des données personnelles inexactes ou incomplètes.
            </p>

            <h3>Droit à l'effacement</h3>
            <p>
              Dans les conditions prévues par la loi, la personne peut demander la suppression de ses données personnelles.
            </p>

            <h3>Droit d'opposition</h3>
            <p>
              La personne peut, dans les conditions prévues par la réglementation, s'opposer au traitement de ses données pour des motifs légitimes.
            </p>

            <h3>Droit de retrait du consentement</h3>
            <p>
              Lorsque le traitement repose sur le consentement, la personne peut retirer celui-ci à tout moment, sans que cela remette en cause la licéité des traitements effectués avant le retrait.
            </p>

            <h3>Droit à la limitation du traitement</h3>
            <p>
              Lorsque les conditions légales sont réunies, la personne peut demander la limitation temporaire du traitement de ses données.
            </p>

            <h3>Droit à la portabilité</h3>
            <p>
              Lorsque ce droit est applicable, la personne peut demander à recevoir les données personnelles la concernant dans un format permettant leur réutilisation ou leur transmission à un autre responsable du traitement.
            </p>
          </Reveal>

          <Reveal delay={1200}>
            <h2>15) Exercice des droits</h2>
            <p>
              Pour exercer ses droits, adressez une demande écrite au DPO, accompagnée d'un élément permettant de vérifier votre identité (minimisé) :
            </p>
            <p>
              Par e-mail : <a href="mailto:dpo@apsi.cg">dpo@apsi.cg</a> (copie : <a href="mailto:dpo@apsi-cg.org">dpo@apsi-cg.org</a>)<br />
              Par courrier : APSI-CG — À l'attention du DPO, 5 rue Moungali-Poto-Poto, Brazzaville, Rép. du Congo<br />
              Objet recommandé : « Exercice de droit RGPD / Loi 29-2019 »
            </p>
            <ul className="check-list">
              <li><strong>Délai de réponse :</strong> 1 mois à compter de la réception de la demande complète, prorogeable de 2 mois en cas de complexité ou de volume (vous en êtes alors informé).</li>
              <li><strong>Gratuité :</strong> l'exercice des droits est gratuit, sauf demande manifestement infondée ou excessive.</li>
              <li><strong>Justificatif d'identité :</strong> une copie de pièce d'identité ne peut être demandée que si un doute raisonnable existe ; elle est supprimée après vérification.</li>
              <li><strong>Refus / limitation :</strong> tout refus motivé vous est notifié avec les voies de recours (§26).</li>
            </ul>
            <p>
              Formulaires de contact et newsletter : vous pouvez aussi exercer vos droits directement via le formulaire d'effacement ci-dessous (§16) — traitement sous 1 mois, confirmation par e-mail.
            </p>
          </Reveal>

          <Reveal delay={1280}>
            <h2 id="data-request">16) Exercer votre droit à l'effacement</h2>
            <p>
              Vous pouvez demander la suppression de l'ensemble des données vous concernant (messages de contact et désinscription de la newsletter) en saisissant votre adresse e-mail ci-dessous.
            </p>
            <DataErasureForm />
          </Reveal>

          <Reveal delay={1360}>
            <h2>17) Cookies et autres traceurs</h2>
            <p>
              Le site peut utiliser des cookies ou technologies similaires afin d'assurer son fonctionnement, améliorer l'expérience utilisateur, sécuriser les services et, lorsque cela est applicable, mesurer l'audience. Consultez notre <Link to="/cookies">politique Cookies</Link> détaillée.
            </p>
            <p>Les cookies peuvent notamment être classés comme suit :</p>
            <ul className="check-list">
              <li><strong>Cookies strictement nécessaires</strong> — Ils sont indispensables au fonctionnement du site et ne peuvent généralement pas être désactivés dans les systèmes nécessaires au fonctionnement du service.</li>
              <li><strong>Cookies de mesure d'audience</strong> — Ils permettent de comprendre comment les utilisateurs utilisent le site et d'améliorer les services proposés.</li>
              <li><strong>Cookies de fonctionnalité</strong> — Ils permettent de mémoriser certaines préférences de l'utilisateur.</li>
              <li><strong>Cookies publicitaires ou de suivi</strong> — Lorsqu'ils sont utilisés, ils ne sont déposés que conformément aux exigences légales applicables et, lorsque cela est nécessaire, après obtention du consentement de l'utilisateur.</li>
            </ul>
            <p>
              L'utilisateur peut gérer ses préférences en matière de cookies à partir du bandeau cookies.
            </p>
          </Reveal>

          <Reveal delay={1440}>
            <h2>18) Sécurité des données</h2>
            <p>
              L'APSI-CG met en œuvre des mesures techniques et organisationnelles appropriées afin de protéger les données personnelles contre :
            </p>
            <ul className="check-list">
              <li>L'accès non autorisé;</li>
              <li>La divulgation illicite;</li>
              <li>La perte;</li>
              <li>La destruction;</li>
              <li>La modification non autorisée;</li>
              <li>L'utilisation frauduleuse;</li>
              <li>Tout autre traitement illicite.</li>
            </ul>
            <p>Ces mesures peuvent notamment comprendre :</p>
            <ul className="check-list">
              <li>La limitation des accès aux seules personnes habilitées;</li>
              <li>La gestion des droits d'accès;</li>
              <li>L'utilisation de mécanismes d'authentification;</li>
              <li>La sécurisation des communications;</li>
              <li>La sauvegarde des données;</li>
              <li>La mise à jour des systèmes;</li>
              <li>La sensibilisation des personnes habilitées;</li>
              <li>La surveillance et la gestion des incidents de sécurité.</li>
            </ul>
            <p>
              Nonobstant les mesures mises en œuvre, aucun système informatique ne peut garantir une sécurité absolue. En cas d'incident susceptible de porter atteinte aux droits et libertés des personnes concernées, l'APSI-CG mettra tout en œuvre pour faire cesser les atteintes sur le plan technique et judiciaire.
            </p>
          </Reveal>

          <Reveal delay={1520}>
            <h2>19) Gestion des violations de données</h2>
            <p>
              Une violation désigne notamment une destruction, perte, modification, divulgation ou accès non autorisé à des données personnelles.
            </p>
            <p>En cas de violation, la procédure APSI-CG prévoit :</p>
            <ul className="check-list">
              <li>D'identifier, contenir et documenter l'incident dans le registre des violations (art. 33 RGPD) ;</li>
              <li>D'évaluer le risque pour les droits et libertés ;</li>
              <li>De notifier l'autorité compétente (ARPCE) sans retard et, si possible, dans les 72 heures après en avoir eu connaissance — sauf si le risque est improbable ;</li>
              <li>D'informer les personnes concernées sans retard lorsque le risque est élevé, en langage clair, avec les mesures recommandées ;</li>
              <li>De prendre les mesures correctives et de prévenir toute récurrence.</li>
            </ul>
            <p>
              Registre des violations tenu par le DPO et consultable par l'autorité sur demande.
            </p>
          </Reveal>

          <Reveal delay={1600}>
            <h2>20) Données relatives aux mineurs</h2>
            <p>
              Le site n'a pas vocation à collecter intentionnellement des données personnelles de mineurs sans respecter les conditions prévues par la législation applicable.
            </p>
            <p>
              Lorsque la collecte de données concernant un mineur est nécessaire, nous mettrons en œuvre les garanties appropriées prévues par la réglementation.
            </p>
          </Reveal>

          <Reveal delay={1680}>
            <h2>21) Données sensibles / données particulières</h2>
            <p>
              Nous ne collectons pas de données personnelles sensibles par l'intermédiaire du site, sauf lorsque cette collecte est nécessaire, légalement autorisée et réalisée dans les conditions prévues par la législation applicable.
            </p>
            <p>
              Les catégories particulières de données font l'objet de mesures de protection renforcées.
            </p>
          </Reveal>

          <Reveal delay={1760}>
            <h2>22) Prospection et communications électroniques</h2>
            <p>
              Lorsque nous adressons des communications électroniques à caractère promotionnel ou de prospection, celles-ci sont réalisées conformément aux exigences de la législation applicable.
            </p>
            <p>
              La loi congolaise prévoit notamment que la prospection directe utilisant des données personnelles est soumise au consentement préalable de la personne concernée, sous réserve des conditions et exceptions prévues par la loi.
            </p>
            <p>
              L'utilisateur peut se désinscrire des communications électroniques à tout moment en utilisant le mécanisme de désinscription prévu dans les messages ou en contactant notre DPO.
            </p>
          </Reveal>

          <Reveal delay={1840}>
            <h2>23) Liens vers des sites tiers</h2>
            <p>
              Le site peut contenir des liens vers des sites internet ou services appartenant à des tiers. Nous ne sommes pas responsables des pratiques de confidentialité, du contenu ou des mesures de sécurité mises en œuvre par ces sites tiers.
            </p>
            <p>
              Nous recommandons aux utilisateurs de consulter les politiques de confidentialité des sites qu'ils visitent.
            </p>
          </Reveal>

          <Reveal delay={1920}>
            <h2>24) Réseaux sociaux</h2>
            <p>
              Lorsque le site contient des liens ou fonctionnalités permettant d'accéder aux réseaux sociaux de l'APSI-CG, l'utilisation de ces plateformes est soumise aux politiques de confidentialité propres à leurs opérateurs.
            </p>
            <p>
              Les interactions avec ces plateformes peuvent entraîner la collecte de données personnelles par les opérateurs concernés.
            </p>
          </Reveal>

          <Reveal delay={1960}>
            <h2>24bis) Décisions automatisées et profilage</h2>
            <p>
              Aucune décision produisant des effets juridiques ou vous affectant de manière significative n'est prise sur le seul fondement d'un traitement automatisé ou d'un profilage au sens de l'article 22 du RGPD.
            </p>
            <p>
              Les seuls tris automatisés éventuels concernent la newsletter (segmentation par centre d'intérêt déclaré) et restent soumis à votre consentement et à un contrôle humain ; vous pouvez vous y opposer à tout moment auprès du DPO.
            </p>
          </Reveal>

          <Reveal delay={2000}>
            <h2>25) Modifications de la présente politique</h2>
            <p>L'APSI-CG peut modifier la présente Politique de confidentialité afin de tenir compte :</p>
            <ul className="check-list">
              <li>De l'évolution du site;</li>
              <li>De l'évolution des traitements de données;</li>
              <li>De l'évolution des technologies;</li>
              <li>Des modifications législatives et réglementaires;</li>
              <li>Des recommandations ou décisions de l'autorité compétente.</li>
            </ul>
            <p>
              La version applicable est celle publiée sur le site à la date de consultation. En cas de modification substantielle susceptible d'affecter les droits des utilisateurs, ceux-ci pourront être informés par tout moyen approprié.
            </p>
            <p>
              La date de dernière mise à jour figure en haut du présent document. Nous vous invitons à la consulter régulièrement.
            </p>
          </Reveal>

          <Reveal delay={2080}>
            <h2>26) Réclamation auprès de l'autorité compétente</h2>
            <p>
              Si vous estimez, après nous avoir contactés (DPO : <a href="mailto:dpo@apsi.cg">dpo@apsi.cg</a>), que vos droits ne sont pas respectés, vous pouvez introduire une réclamation :
            </p>
            <ul className="check-list">
              <li><strong>En République du Congo :</strong> Agence de Régulation des Postes et des Communications Électroniques (ARPCE) — Direction de la protection des données, Avenue de l'Amitié, Centre-ville, Brazzaville — <a href="https://www.arpce.cg" target="_blank" rel="noreferrer">arpce.cg</a> — tél. +242 05 510 72 72. L'ARPCE est l'autorité désignée par la loi n° 29-2019.</li>
              <li><strong>Pour les résidents de l'UE/EEE :</strong> auprès de votre autorité de contrôle locale (ex. CNIL en France — 3 Place de Fontenoy, 75007 Paris — <a href="https://www.cnil.fr/plaintes" target="_blank" rel="noreferrer">cnil.fr/plaintes</a>), sans préjudice d'un recours juridictionnel.</li>
            </ul>
            <p>
              Délai indicatif : introduisez votre réclamation dans un délai raisonnable après la réponse (ou l'absence de réponse) du DPO sous 1 mois. La saisine de l'autorité ne suspend pas votre droit à un recours juridictionnel.
            </p>
          </Reveal>

          <Reveal delay={2160}>
            <div className="legal-contact">
              <h2>Nous contacter</h2>
              <div className="contact-grid-simple">
                {CONTACT_CARDS.slice(0, 2).map((c) => (
                  <div key={c.title} className="contact-line">
                    <span className="feature-icon"><c.icon size={20} strokeWidth={1.8} /></span>
                    <strong>{c.title}</strong>
                    {c.lines.map((l, j) => (
                      <p key={j}>{l}</p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={2240}>
            <p className="legal-small">
              Politique de confidentialité mise à jour le {new Date().toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function DataErasureForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(null);
  return (
    <form
      className="erase-form"
      onSubmit={(e) => {
        e.preventDefault();
        setStatus({ type: "loading", text: "Demande en cours…" });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return setStatus({ type: "err", text: "E-mail invalide." });
        }
        contactApi
          .erase(email)
          .then(() => setStatus({ type: "ok", text: "Vos données personnelles (messages et newsletter) ont été supprimées. Un courriel de confirmation vous a été envoyé." }))
          .catch(() => setStatus({ type: "err", text: "Une erreur est survenue. Réessayez ou contactez le DPO." }));
      }}
    >
      <label htmlFor="erase-email">Adresse e-mail *</label>
      <input
        id="erase-email"
        type="email"
        required
        placeholder="vous@entreprise.cg"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="submit" className="btn btn--sm" disabled={status?.type === "loading"}>
        <span className="btn-inner">Demander la suppression</span>
      </button>
      {status && <div className={`form-status form-status--${status.type}`}>{status.text}</div>}
    </form>
  );
}
