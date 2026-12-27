# frozen_string_literal: true

# The site as data, for AI agents and scripts:
#
#   /ko/posts/<slug>.json   a post: metadata, facts, and the text by section
#   /ko/posts/<slug>.md     the same post as plain Markdown
#   /ko/resume.json         the resume and portfolio, from _data
#   /data/index.json        the list of all of these
#
# llms.txt links to them, and so does the head of each page.
# The facts of a post come from _data/facts/<slug>.yml. See docs/AI-DATA.md.

require 'json'

module Jekyll
  module AiData
    SCHEMA_VERSION = 1
    LANGUAGES = %w[ko en].freeze
    PROFILES = %w[resume portfolio].freeze
    # Labels and layout settings of the page, not information about the person
    PROFILE_SKIP = %w[labels location picture contents].freeze
    # Decoration that is left out at any depth
    DECORATION = %w[headerIcon].freeze
    INDEX_PATH = '/data/index.json'

    # A file that is written as it is, without Liquid, Markdown, or a layout
    class TextFile < StaticFile
      def initialize(site, url, text)
        super(site, site.source, File.dirname(url), File.basename(url))
        @text = text
      end

      def path = File.join(@base, @dir, @name)
      def modified_time = @site.time
      def modified? = true

      def write(dest)
        target = destination(dest)
        FileUtils.mkdir_p(File.dirname(target))
        File.write(target, @text)
        true
      end
    end

    module Text
      # The strip_html filter of Liquid, the same one that the templates use
      HTML = Object.new.extend(Liquid::StandardFilters)

      module_function

      # The Markdown source without the parts that only the site understands
      def clean(markdown, site_url)
        outside_code(markdown) do |text|
          text
            .gsub(/^[*-] .*\n\{:[^}\n]*\btoc\b[^}\n]*\}\n?/, '')
            .gsub(/\{%.*?%\}/m, '')
            .gsub(%r{^[ \t]*</?div[^>]*>[ \t]*\n?}, '')
            .gsub(/^[ \t]*\{:[^}\n]*\}[ \t]*\n?/, '')
            .gsub(/\{:[^}\n]*\}/, '')
            .gsub(%r{(\]\(|(?:src|href)=")/(?!/)}) { "#{Regexp.last_match(1)}#{site_url}/" }
        end.gsub(/\n{3,}/, "\n\n").strip
      end

      def outside_code(markdown)
        markdown.split(/(^```.*?^```[ \t]*$)/m).map { |part| part.start_with?('```') ? part : yield(part) }.join
      end

      # Some posts have their title as a heading at the start, not in the front matter
      def split_title(markdown)
        match = markdown.match(/\A# (.+)\n*/)
        match && match.post_match.match?(/\S/) ? [match[1].strip, match.post_match] : [nil, markdown]
      end

      # [{ heading:, level:, markdown: }], the text before the first heading has no heading
      def sections(markdown)
        list = [{ 'heading' => nil, 'level' => 0, 'lines' => [] }]
        code = false
        markdown.each_line do |line|
          code = !code if line.start_with?('```')
          if !code && (match = line.match(/\A(\#{1,6})\s+(.+?)\s*\z/))
            list << { 'heading' => match[2].gsub(/[*`]/, ''), 'level' => match[1].size, 'lines' => [] }
          else
            list.last['lines'] << line
          end
        end
        list.map { |s| { 'heading' => s['heading'], 'level' => s['level'], 'markdown' => s['lines'].join.strip } }
            .reject { |s| s['heading'].nil? && s['markdown'].empty? }
      end

      def plain(value)
        HTML.strip_html(value.to_s).gsub(/[ \t]+/, ' ').gsub(/ ?\n ?/, "\n").strip
      end
    end

    module Data
      module_function

      # { ko: ..., en: ... } becomes the value of one language
      def localize(value, lang)
        case value
        when Hash
          return localize(value[lang], lang) if !value.empty? && (value.keys - LANGUAGES).empty?

          value.transform_values { |v| localize(v, lang) }
        when Array then value.map { |v| localize(v, lang) }
        else value
        end
      end

      # Drops empty values and HTML. An empty endDate means "still going on", so it stays as null.
      def tidy(value)
        case value
        when Hash
          value.each_with_object({}) do |(key, item), out|
            next if DECORATION.include?(key)

            item = tidy(item)
            if key == 'endDate' && blank?(item) then out[key] = nil
            elsif !blank?(item) then out[key] = item
            end
          end
        when Array then value.map { |v| tidy(v) }.reject { |v| blank?(v) }
        when String then Text.plain(value)
        when Date, Time then value.strftime('%Y-%m-%d')
        else value
        end
      end

      def blank?(value) = value.nil? || (value.respond_to?(:empty?) && value.empty?)
    end

    class Generator < Jekyll::Generator
      safe true
      priority :low

      def generate(site)
        @site = site
        @root = site.config['url'].to_s.chomp('/') + site.config['baseurl'].to_s
        documents = profiles + posts
        add(INDEX_PATH, 'schema_version' => SCHEMA_VERSION, 'site' => "#{@root}/",
                        'author' => author, 'llms_txt' => "#{@root}/llms.txt", 'documents' => documents)
        # For the llms.txt layout
        site.data['ai_data'] = { 'index' => INDEX_PATH, 'documents' => documents }
      end

      private

      def profiles
        PROFILES.product(LANGUAGES).filter_map do |type, lang|
          source = @site.data["#{type}-#{lang}"]
          page = @site.pages.find { |p| p.url.sub(/\.html\z/, '').chomp('/') == "/#{lang}/#{type}" }
          next unless source && page

          content = Data.tidy(source.reject { |key, _| PROFILE_SKIP.include?(key) })
          content['basics'] = content['basics'].reject { |key, _| PROFILE_SKIP.include?(key) } if content['basics']
          entry = describe(page, type, lang, "/#{lang}/#{type}")
          summary = @site.data.dig("#{type}-#{lang}", 'basics', 'contents', "#{type}-#{lang}", 'abstract')
          add("/#{lang}/#{type}.json", { 'schema_version' => SCHEMA_VERSION }.merge(entry)
            .merge('summary' => Text.plain(summary), 'content' => content))
          link(page, entry)
        end
      end

      def posts
        @site.posts.docs.sort_by(&:date).reverse.filter_map do |post|
          lang = post.url[%r{\A/(ko|en)/}, 1]
          next unless lang

          base = post.url.sub(/\.html\z/, '').chomp('/')
          title, markdown = Text.split_title(Text.clean(post.content, @root))
          entry = describe(post, 'post', lang, base)
          entry['title'] = title if title
          facts = @site.data.dig('facts', File.basename(base))
          add("#{base}.md", post_markdown(entry, markdown))
          add("#{base}.json", { 'schema_version' => SCHEMA_VERSION }.merge(entry)
            .merge('author' => author, 'image' => image(post), 'facts' => facts && Data.localize(facts, lang),
                   'sections' => Text.sections(markdown)).compact)
          link(post, entry)
        end
      end

      def describe(page, type, lang, base)
        entry = {
          'type' => type, 'lang' => lang,
          'title' => page.data['title'],
          'description' => Text.plain(page.data['description']).tr("\n", ' '),
          'url' => @root + base, 'json' => "#{@root}#{base}.json"
        }
        if type == 'post'
          entry['markdown'] = "#{@root}#{base}.md"
          entry['date'] = page.date.strftime('%Y-%m-%d')
          entry['tags'] = page.data['tags']
        end
        other = (LANGUAGES - [lang]).first
        translated = base.sub("/#{lang}/", "/#{other}/")
        entry['translation'] = @root + translated if exists?(translated)
        entry.compact
      end

      def exists?(base)
        @urls ||= (@site.pages + @site.posts.docs).map { |p| p.url.sub(/\.html\z/, '').chomp('/') }
        @urls.include?(base)
      end

      # The page links to its data in the head and below the text
      def link(page, entry)
        page.data['ai_data'] = entry.slice('json', 'markdown').transform_values { |url| url.delete_prefix(@root) }
        entry
      end

      def post_markdown(entry, markdown)
        about = [entry['date'], entry['url']].join(', ')
        "# #{entry['title']}\n\n> #{entry['description']}\n\n#{about}\n\n#{markdown}\n"
      end

      def image(post)
        path = post.data['image'].is_a?(Hash) ? post.data['image']['path'] : post.data['image']
        path && (path.start_with?('/') ? @root + path : path)
      end

      def author
        basics = @site.data.dig('resume-en', 'basics') || {}
        { 'name' => 'Jeayoung Jeon', 'name_ko' => '전제영', 'label' => basics['label'], 'url' => "#{@root}/" }.compact
      end

      def add(url, content)
        text = content.is_a?(String) ? content : "#{JSON.pretty_generate(content)}\n"
        @site.static_files << TextFile.new(@site, url, text)
      end
    end
  end
end
